import { EventType, Interrupt, MessagesSnapshotEvent, ResumeEntry, StateDeltaEvent } from '@ag-ui/core';
import { InteractiveOption, QuestionRequest } from 'types';

export function isAgUiEvent(event: unknown, type: EventType): boolean {
  return !!event && typeof event === 'object' && (event as { type?: EventType }).type === type;
}

export function interruptToQuestion(interrupt: Interrupt): QuestionRequest {
  const schema = interrupt.responseSchema as { enum?: unknown[] } | undefined;
  const options: InteractiveOption[] | undefined = Array.isArray(schema?.enum)
    ? schema.enum.map((value) => ({ label: String(value), value: String(value) }))
    : interrupt.toolCallId
      ? [
          { label: 'Approve', value: 'approved' },
          { label: 'Cancel', value: 'cancelled' },
        ]
      : undefined;

  return {
    id: interrupt.id,
    kind: interrupt.toolCallId ? 'approval' : options ? 'selection' : 'input',
    message: interrupt.message,
    reason: interrupt.reason,
    toolCallId: interrupt.toolCallId,
    responseSchema: interrupt.responseSchema as QuestionRequest['responseSchema'],
    options,
    metadata: interrupt.metadata,
    source: 'ag-ui',
  };
}

export function interruptEventToQuestion(event: unknown): QuestionRequest | null {
  if (!isAgUiEvent(event, EventType.RUN_FINISHED)) {
    return null;
  }
  const outcome = (event as { outcome?: { type?: string; interrupts?: Interrupt[] } }).outcome;
  const interrupt = outcome?.type === 'interrupt' ? outcome.interrupts?.[0] : undefined;
  return interrupt ? interruptToQuestion(interrupt) : null;
}

export function messagesSnapshotFromEvent(event: unknown): MessagesSnapshotEvent | null {
  return isAgUiEvent(event, EventType.MESSAGES_SNAPSHOT) ? (event as MessagesSnapshotEvent) : null;
}

export function stateDeltaFromEvent(event: unknown): StateDeltaEvent | null {
  return isAgUiEvent(event, EventType.STATE_DELTA) ? (event as StateDeltaEvent) : null;
}

export function questionToResumeEntry(
  question: QuestionRequest,
  payload: unknown,
  status: ResumeEntry['status'] = 'resolved'
): ResumeEntry {
  return { interruptId: question.id, status, payload, metadata: question.metadata };
}

export function resumeEntryToWire(entry: ResumeEntry): Record<string, unknown> {
  return {
    interrupt_id: entry.interruptId,
    status: entry.status,
    ...(entry.payload !== undefined ? { payload: entry.payload } : {}),
    ...(entry.metadata !== undefined ? { metadata: entry.metadata } : {}),
  };
}
