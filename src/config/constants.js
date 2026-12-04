export const SERVER_CONFIG = {
  PORT: 8080,
  FALLBACK_PORT: 8081,
  CHUNK_SIZE_BYTES: 64 * 1024,
  PIN_LENGTH: 6,
  MAX_CLIENTS: 1,
  INACTIVITY_TIMEOUT_MS: 15 * 60 * 1000,
};

export const CONNECTION_STATUS = {
  IDLE: 'idle',
  WAITING: 'waiting',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  ERROR: 'error',
};

export const TRANSFER_DIRECTION = {
  SENT: 'sent',
  RECEIVED: 'received',
};

export const TRANSFER_STATUS = {
  QUEUED: 'queued',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

export const CLIPBOARD_SOURCE = {
  PHONE: 'phone',
  LAPTOP: 'laptop',
};
