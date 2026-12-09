// ==================== OpenAI-compatible JSON paths ====================

/** Default path to text content in streaming responses (OpenAI SSE/JSONL format). */
export const DEFAULT_TEXT_PATH = 'choices[0].delta.content';

/** Path to the role field in streaming deltas. */
export const DEFAULT_ROLE_PATH = 'choices[0].delta.role';

/** Path to reasoning/thinking content in streaming deltas. */
export const DEFAULT_REASONING_PATH = 'choices[0].delta.reasoning';

/** Path to text content in non-streaming JSON responses. */
export const DEFAULT_JSON_REPLY_PATH = 'choices[0].message.content';

// ==================== Streaming defaults ====================

export const DEFAULT_STREAMING = {
  textPath: DEFAULT_TEXT_PATH,
} as const;

/** Default SSE extraction mode values. */
export const DEFAULT_TEXT_EVENT_TYPE = 'TEXT_MESSAGE_CONTENT';
export const DEFAULT_TEXT_DELTA_FIELD = 'delta';

/** Default SSE data prefix. */
export const DEFAULT_DATA_PREFIX = 'data: ';

/** Default event breaks setting — enabled by default. */
export const DEFAULT_EVENT_BREAKS = true;

// ==================== Polling defaults ====================

export const DEFAULT_POLLING = {
  intervalMs: 1000,
  maxAttempts: 10,
  statusField: 'status',
  successValue: 'completed',
  resultField: 'result',
} as const;

// ==================== Chat reply field defaults ====================

export const DEFAULT_CHAT_REPLY_FIELD = {
  streaming: DEFAULT_TEXT_PATH,
  json: DEFAULT_JSON_REPLY_PATH,
};

// ==================== History defaults ====================

/** Default user message fields for local history mode. */
export const DEFAULT_USER_MESSAGE_FIELDS = ['role', 'content'] as const;

/** Default assistant message fields for local history mode (OpenAI-compatible). */
export const DEFAULT_ASSISTANT_MESSAGE_FIELDS = [DEFAULT_ROLE_PATH, DEFAULT_TEXT_PATH] as const;

export const DEFAULT_HISTORY = {
  userMessageFields: DEFAULT_USER_MESSAGE_FIELDS,
  assistantMessageFields: DEFAULT_ASSISTANT_MESSAGE_FIELDS,
  historyField: 'messages',
  maxMessages: 100,
} as const;

/** Default history sync event type. */
export const DEFAULT_HISTORY_SYNC_EVENT_TYPE = 'MESSAGES_SNAPSHOT';

/** Default history sync messages path. */
export const DEFAULT_HISTORY_SYNC_MESSAGES_PATH = 'messages';

// ==================== Reasoning defaults ====================

export const DEFAULT_REASONING = {
  mode: 'api_field' as const,
  apiField: DEFAULT_REASONING_PATH,
  textPath: DEFAULT_TEXT_PATH,
  startMarker: '<thinking>',
  endMarker: '</thinking>',
} as const;

/** Default separate reasoning event type. */
export const DEFAULT_REASONING_EVENT_TYPE = 'THINKING_START';

/** Default separate reasoning content field. */
export const DEFAULT_REASONING_CONTENT_FIELD = 'THINKING_TEXT_MESSAGE_CONTENT';

/** Default separate reasoning result field. */
export const DEFAULT_REASONING_RESULT_FIELD = 'THINKING_END';

// ==================== Disabled config defaults ====================

export const DEFAULT_POLLING_FALSE = { enabled: false } as const;
export const DEFAULT_STREAMING_FALSE = { enabled: false } as const;
export const DEFAULT_REASONING_FALSE = { enabled: false } as const;
export const DEFAULT_HISTORY_FALSE = { enabled: false } as const;

// ==================== Other defaults ====================

export const DEFAULT_TIMEOUT = 0;
export const DEFAULT_RETRY = 0;
export const DEFAULT_FILE_FIELD = 'attachment';
