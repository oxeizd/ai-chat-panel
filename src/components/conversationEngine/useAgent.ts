import { useState, useEffect, useMemo, useCallback } from 'react';
import { AgentConfig, TraceStep } from 'types';
import { Agent } from './core/agent';

export const useAgent = (config: AgentConfig | null) => {
  const [isLoading, setIsLoading] = useState(false);
  const { agent, agentError } = useMemo(() => {
    if (!config) {
      return { agent: null, agentError: null };
    }

    try {
      return { agent: new Agent(config), agentError: null };
    } catch (error) {
      console.error('Failed to initialize agent from config:', error, config);
      return {
        agent: null,
        agentError: error instanceof Error ? error.message : String(error),
      };
    }
  }, [config]);

  useEffect(() => () => agent?.abort(), [agent]);

  const sendMessage = useCallback(
    async (userInput: string, additionalContext?: Record<string, any>, onTrace?: (step: TraceStep) => void) => {
      if (!agent) {
        throw new Error(agentError || 'Agent not initialized');
      }

      setIsLoading(true);

      try {
        return await agent.sendMessage(userInput, additionalContext, onTrace);
      } finally {
        setIsLoading(false);
      }
    },
    [agent, agentError]
  );

  const runOperation = useCallback(
    async (operation: string, additionalContext?: Record<string, any>) => {
      if (!agent) {
        throw new Error(agentError || 'Agent not initialized');
      }

      return agent.runOperation(operation, additionalContext);
    },
    [agent, agentError]
  );

  const resetSession = useCallback(() => {
    return agent?.resetSession();
  }, [agent]);

  const abort = useCallback(() => {
    agent?.abort();
  }, [agent]);

  /**
   * Используется после loadThread().
   *
   * Помечает session как существующую, поэтому executeWorkflow()
   * не должен выполнять startupOperation при следующем сообщении.
   */
  const markSessionStarted = useCallback(() => {
    agent?.markSessionStarted();
  }, [agent]);

  const onChunk = useCallback(
    (handler: (chunk: string) => void) => {
      return agent?.onChunk(handler) ?? (() => {});
    },
    [agent]
  );

  const onReasoningStart = useCallback(
    (handler: (payload?: { title?: string }) => void) => {
      return agent?.on('reasoning:start', handler) ?? (() => {});
    },
    [agent]
  );

  const onReasoningChunk = useCallback(
    (handler: (chunk: string) => void) => {
      return agent?.on('reasoning:chunk', handler) ?? (() => {});
    },
    [agent]
  );

  const onReasoningEnd = useCallback(
    (handler: (fullText: string) => void) => {
      return agent?.on('reasoning:end', handler) ?? (() => {});
    },
    [agent]
  );

  const onContextUpdate = useCallback(
    (handler: (ctx: Record<string, any>) => void) => {
      return agent?.on('contextUpdate', handler) ?? (() => {});
    },
    [agent]
  );

  const onMessagesSnapshot = useCallback(
    (handler: (messages: any[]) => void) => agent?.onMessagesSnapshot(handler) ?? (() => {}),
    [agent]
  );

  const onFileAttachment = useCallback(
    (handler: (file: any) => void) => {
      return agent?.on('fileAttachment', handler) ?? (() => {});
    },
    [agent]
  );

  const onInteractive = useCallback(
    (handler: (payload: any) => void) => {
      return agent?.on('interactive', handler) ?? (() => {});
    },
    [agent]
  );

  const onQuestion = useCallback(
    (handler: (payload: any) => void) => {
      return agent?.on('question', handler) ?? (() => {});
    },
    [agent]
  );

  const getContextValue = useCallback(
    (key: string) => {
      return agent?.getContextValue(key);
    },
    [agent]
  );

  const getContext = useCallback(() => {
    return agent?.getContext();
  }, [agent]);

  const setContext = useCallback(
    (partial: Record<string, any>) => {
      agent?.setContext(partial);
    },
    [agent]
  );

  return {
    agent,
    isLoading,
    agentError,
    sendMessage,
    resetSession,
    abort,
    onChunk,
    onReasoningStart,
    onReasoningChunk,
    onReasoningEnd,
    onContextUpdate,
    onMessagesSnapshot,
    getContextValue,
    getContext,
    setContext,
    onFileAttachment,
    onInteractive,
    onQuestion,
    runOperation,
    markSessionStarted,
  };
};
