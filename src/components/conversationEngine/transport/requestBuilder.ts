import { EndpointConfig, RequestConfig, TraceStep } from 'types';
import { resolveObject, resolveString } from '../utils/templating';
import { buildEndpointUrl, safeParseJson } from '../utils/utils';
import { injectHistory, saveUserMessages } from '../core/historyManager';
import { ResumeEntry } from '@ag-ui/core';
import { resumeEntryToWire } from './agui/mapper';

export function buildRequestConfig(
  ep: EndpointConfig,
  context: Record<string, any>,
  onTrace?: (step: TraceStep) => void
): RequestConfig {
  const url = buildEndpointUrl(ep.url || '', ep.path, context);
  const method = (ep.method ?? 'POST').toUpperCase();
  const headers: Record<string, string> = {};

  for (const [k, v] of Object.entries(ep.headers ?? {})) {
    headers[k] = typeof v === 'string' ? resolveString(v, context) : String(v);
  }

  if (!('Content-Type' in headers)) {
    headers['Content-Type'] = 'application/json';
  }

  let body: string | undefined = undefined;

  if (ep.body != null && method !== 'GET' && method !== 'HEAD') {
    if (typeof ep.body === 'string') {
      body = resolveString(ep.body, context);
    } else {
      const bodyStr = resolveObject(ep.body, context);
      body = JSON.stringify(bodyStr);
    }
  }

  if (ep.historyConfig?.enabled && body) {
    const mode = ep.historyConfig.mode;
    const historyField = mode === 'local' ? (ep.historyConfig.historyField ?? 'messages') : 'messages';

    if (mode === 'incoming_sync' && context.__history) {
      const bodyObj = safeParseJson(body) as Record<string, any>;
      if (typeof bodyObj === 'object' && bodyObj !== null) {
        let messages = context.__history.slice();
        const currentMessages = bodyObj[historyField];
        if (Array.isArray(currentMessages)) {
          const newUserMsg = currentMessages.filter((m) => m?.role === 'user').pop();
          if (newUserMsg) {
            messages.push(newUserMsg);
            context.__history = messages;
          }
        }
        bodyObj[historyField] = messages;
        body = JSON.stringify(bodyObj);
      } else {
        body = injectHistory(body, context, { ...ep.historyConfig, historyField }) as string;
      }
    } else if (mode === 'local') {
      const bodyObj = safeParseJson(body) as Record<string, any>;
      if (typeof bodyObj === 'object' && bodyObj !== null) {
        const messages = bodyObj[historyField];
        if (Array.isArray(messages)) {
          saveUserMessages(context, messages, ep.historyConfig, onTrace);
          body = injectHistory(body, context, ep.historyConfig) as string;
        }
      }
    }
  }

  // AG-UI always receives the current user turn in the standard messages
  // array. Scenario selection belongs to the mock process, never this body.
  const isAgUi = ep.streaming?.enabled === true && ep.streaming.parseStrategy === 'ag-ui';
  if (isAgUi && body && method !== 'GET' && method !== 'HEAD') {
    const bodyObj = safeParseJson(body);
    if (bodyObj && typeof bodyObj === 'object' && !Array.isArray(bodyObj)) {
      const aguiBody = bodyObj as Record<string, any>;
      const messages = Array.isArray(aguiBody.messages) ? aguiBody.messages.slice() : [];
      const userInput = context.user_input;
      if (typeof userInput === 'string' && userInput.trim()) {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage?.role !== 'user' || lastMessage.content !== userInput) {
          messages.push({ role: 'user', content: userInput });
        }
      }
      aguiBody.messages = messages;
      body = JSON.stringify(aguiBody);
    }
  }

  if (isAgUi && body && context.__aguiResume) {
    const bodyObj = safeParseJson(body);
    if (bodyObj && typeof bodyObj === 'object' && !Array.isArray(bodyObj)) {
      const aguiBody = bodyObj as Record<string, any>;
      aguiBody.resume = (context.__aguiResume as ResumeEntry[]).map(resumeEntryToWire);
      if (context.__aguiThreadId !== undefined && aguiBody.thread_id === undefined) {
        aguiBody.thread_id = context.__aguiThreadId;
      }
      if (context.__aguiRunId !== undefined && aguiBody.run_id === undefined) {
        aguiBody.run_id = context.__aguiRunId;
      }
      body = JSON.stringify(aguiBody);
    }
  }

  return { url, method, headers, body, onTrace };
}
