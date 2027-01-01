export const SERVER_CONFIG = {
  PORT: 8080,
  FALLBACK_PORT: 8081,
  CHUNK_SIZE_BYTES: 64 * 1024,
  PIN_LENGTH: 6,
  MAX_CLIENTS: 1,
  MAX_PIN_ATTEMPTS: 5,
  INACTIVITY_TIMEOUT_MS: 15 * 60 * 1000,
  DEFAULT_HOTSPOT_IP: '192.168.43.1',
  PROGRESS_THROTTLE_MS: 150,
  CLIPBOARD_SYNC_DEBOUNCE_MS: 200,
  MAX_CLIPBOARD_IMAGE_BYTES: 10 * 1024 * 1024,
};

// Standard RFC 6455 GUID used during WebSocket handshake hashing
export const WS_MAGIC_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

export const WS_MSG = {
  AUTH: 'auth',
  AUTH_OK: 'auth_ok',
  AUTH_ERROR: 'auth_error',
  BUSY: 'busy',
  FILE_OFFER: 'file_offer',
  FILE_RECEIVED: 'file_received',
  CLIPBOARD_TEXT: 'clipboard_text',
  CLIPBOARD_CLEAR: 'clipboard_clear',
  CLIPBOARD_IMAGE: 'clipboard_image',
  CLIPBOARD_IMAGE_CLEAR: 'clipboard_image_clear',
  CLIPBOARD_CLIP_REMOVE: 'clipboard_clip_remove',
  CLIPBOARD_HISTORY_CLEAR: 'clipboard_history_clear',
  DISCONNECT: 'disconnect',
  PING: 'ping',
  PONG: 'pong',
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
