import { Buffer } from 'buffer';
import { NativeModules, Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import * as Network from 'expo-network';
import { SERVER_CONFIG, WS_MSG } from '../../config/constants';
import { guessMimeType } from '../../utils/formatters';
import { generateId, generatePin, generateToken, isPrivateIpv4 } from '../../utils/network';
import {
  clearOfferedFiles,
  createUploadWriter,
  getClipboardDir,
  getOfferedFile,
  getReceivedDir,
  streamFileToSocket,
} from '../transfer/fileTransferService';
import {
  buildHeadersOnly,
  buildHttpResponse,
  buildJsonResponse,
  findHeaderEnd,
  parseHttpHeaders,
} from './httpHandler';
import { LAPTOP_CLIENT_HTML } from './laptopClientHtml';
import {
  buildWsHandshakeResponse,
  computeAcceptKey,
  decodeWsFrame,
  encodeWsFrame,
  encodeWsJson,
} from './wsHandler';

const MAX_WS_PAYLOAD_BYTES = 2 * 1024 * 1024;

// Load native TCP module lazily so Web and Expo Go never crash on missing TcpSockets
function getTcpSocket() {
  if (Platform.OS === 'web' || !NativeModules.TcpSockets) {
    return null;
  }
  try {
    const mod = require('react-native-tcp-socket');
    return mod.default || mod;
  } catch (e) {
    return null;
  }
}

// Safely write to a socket without throwing if the client already disconnected
function safeWrite(socket, data) {
  if (!socket || socket.destroyed) return false;
  try {
    return socket.write(data);
  } catch (e) {
    return false;
  }
}

// Safely end a socket with optional final payload
function safeEnd(socket, data) {
  if (!socket || socket.destroyed) return;
  try {
    if (data !== undefined) {
      socket.end(data);
    } else {
      socket.end();
    }
  } catch (e) {}
}

let tcpServer = null;
let currentPort = SERVER_CONFIG.PORT;
let currentPin = '';
let sessionToken = null;
let clientSocket = null;
let wrongPinAttempts = 0;
let inactivityTimer = null;
let clipboardImageMeta = null;
let callbacks = {};

// Register Redux/UI callbacks used by the local server
export function setServerCallbacks(nextCallbacks) {
  callbacks = nextCallbacks || {};
}

// Detect phone's private WiFi IPv4; fall back to standard Android hotspot IP
export async function detectLocalIp() {
  if (Platform.OS === 'web') {
    return { ipAddress: SERVER_CONFIG.DEFAULT_HOTSPOT_IP, isFallback: true };
  }

  try {
    const ip = await Network.getIpAddressAsync();
    if (isPrivateIpv4(ip)) {
      return { ipAddress: ip, isFallback: false };
    }
  } catch (e) {}

  return { ipAddress: SERVER_CONFIG.DEFAULT_HOTSPOT_IP, isFallback: true };
}

function resetInactivityTimer() {
  if (inactivityTimer) {
    clearTimeout(inactivityTimer);
  }
  if (!clientSocket) {
    return;
  }
  inactivityTimer = setTimeout(() => {
    disconnectClient(true);
    if (callbacks.onToast) {
      callbacks.onToast('Session timed out after inactivity', 'info');
    }
  }, SERVER_CONFIG.INACTIVITY_TIMEOUT_MS);
}

function clearInactivityTimer() {
  if (inactivityTimer) {
    clearTimeout(inactivityTimer);
    inactivityTimer = null;
  }
}

function sendWs(message) {
  if (!clientSocket || clientSocket.destroyed) {
    return false;
  }
  const ok = safeWrite(clientSocket, encodeWsJson(message));
  if (ok !== false || (clientSocket && !clientSocket.destroyed)) {
    resetInactivityTimer();
    return true;
  }
  return false;
}

function bindOnPort(port) {
  const TcpSocket = getTcpSocket();
  if (!TcpSocket) {
    return Promise.reject(new Error('Native TCP module missing. Use Android APK or Dev Build.'));
  }

  return new Promise((resolve, reject) => {
    const server = TcpSocket.createServer((socket) => {
      handleConnection(socket);
    });

    server.once('error', (err) => {
      try {
        server.close();
      } catch (e) {}
      reject(err);
    });

    server.listen({ port, host: '0.0.0.0', reuseAddress: true }, () => {
      resolve(server);
    });
  });
}

// Start the single local TCP server (tries 8080, falls back to 8081)
export async function startLocalServer() {
  if (Platform.OS === 'web' || !NativeModules.TcpSockets) {
    throw new Error('Local server requires the installed Android APK or Dev Build.');
  }

  await stopLocalServer();
  clearOfferedFiles();
  clipboardImageMeta = null;

  const { ipAddress, isFallback } = await detectLocalIp();
  currentPin = generatePin(SERVER_CONFIG.PIN_LENGTH, Crypto.getRandomBytes);
  sessionToken = null;
  wrongPinAttempts = 0;

  let server;
  let boundPort = SERVER_CONFIG.PORT;

  try {
    server = await bindOnPort(SERVER_CONFIG.PORT);
  } catch (err) {
    if (err && err.code === 'EADDRINUSE') {
      boundPort = SERVER_CONFIG.FALLBACK_PORT;
      server = await bindOnPort(SERVER_CONFIG.FALLBACK_PORT);
    } else {
      throw err;
    }
  }

  tcpServer = server;
  currentPort = boundPort;

  tcpServer.on('error', (err) => {
    if (callbacks.onError) {
      callbacks.onError(err?.message || 'Server socket error');
    }
  });

  return { ipAddress, port: currentPort, pin: currentPin, isFallback };
}

// Disconnect the active laptop client without stopping the listening server
export function disconnectClient(keepWaiting = true) {
  clearInactivityTimer();
  const old = clientSocket;
  clientSocket = null;
  sessionToken = null;
  wrongPinAttempts = 0;

  if (old && !old.destroyed) {
    safeWrite(old, encodeWsJson({ type: WS_MSG.DISCONNECT }));
    safeWrite(old, encodeWsFrame('', 0x8));
    safeEnd(old);
  }

  if (callbacks.onDisconnected) {
    callbacks.onDisconnected(keepWaiting);
  }
}

// Stop the server completely and wipe active session state
export async function stopLocalServer() {
  disconnectClient(false);
  const server = tcpServer;
  tcpServer = null;
  currentPin = '';
  clipboardImageMeta = null;

  if (server) {
    await new Promise((resolve) => {
      try {
        server.close(() => resolve());
      } catch (e) {
        resolve();
      }
    });
  }
}

// Notify the connected browser about a newly offered file from the phone
export function notifyFileOffer(fileInfo) {
  return sendWs({
    type: WS_MSG.FILE_OFFER,
    file: {
      id: fileInfo.id,
      name: fileInfo.name,
      size: fileInfo.size,
      mimeType: fileInfo.mimeType,
    },
  });
}

// Push live or saved text clipboard updates to the connected browser
export function sendClipboardTextToLaptop(text, options = {}) {
  return sendWs({
    type: WS_MSG.CLIPBOARD_TEXT,
    text: String(text || ''),
    addToHistory: options.addToHistory !== false,
    id: options.id || null,
  });
}

// Clear the shared clipboard text box on the connected browser
export function sendClipboardClearToLaptop() {
  return sendWs({ type: WS_MSG.CLIPBOARD_CLEAR });
}

// Remove the shared clipboard image on the server and connected browser
export function sendClipboardImageClearToLaptop() {
  clipboardImageMeta = null;
  return sendWs({ type: WS_MSG.CLIPBOARD_IMAGE_CLEAR });
}

// Remove one saved clip entry on the connected browser
export function sendClipRemoveToLaptop(id) {
  return sendWs({ type: WS_MSG.CLIPBOARD_CLIP_REMOVE, id: String(id || '') });
}

// Clear all saved clip history entries on the connected browser
export function sendClipHistoryClearToLaptop() {
  return sendWs({ type: WS_MSG.CLIPBOARD_HISTORY_CLEAR });
}

// Register a phone-picked image so the browser can fetch it over HTTP
export function sendClipboardImageToLaptop(imageInfo) {
  clipboardImageMeta = {
    uri: imageInfo.uri,
    name: imageInfo.name || 'clipboard-image.png',
    mimeType: imageInfo.mimeType || 'image/png',
    size: imageInfo.size || 0,
  };
  return sendWs({
    type: WS_MSG.CLIPBOARD_IMAGE,
    name: clipboardImageMeta.name,
  });
}

export function isServerRunning() {
  return tcpServer !== null;
}

export function isClientConnected() {
  return clientSocket !== null && sessionToken !== null;
}

// Handle every incoming TCP connection (HTTP requests + WS upgrade)
function handleConnection(socket) {
  let mode = 'http';
  let headerBuffer = Buffer.alloc(0);
  let wsBuffer = Buffer.alloc(0);
  let uploadState = null;

  // Prevent unhandled socket errors when a browser tab closes abruptly
  socket.on('error', () => {
    if (uploadState) {
      uploadState.writer.abort();
      if (uploadState.transferId && callbacks.onTransferFail) {
        callbacks.onTransferFail(uploadState.transferId, 'Connection lost');
      }
      uploadState = null;
    }
  });

  socket.on('close', () => {
    if (uploadState) {
      uploadState.writer.abort();
      if (uploadState.transferId && callbacks.onTransferFail) {
        callbacks.onTransferFail(uploadState.transferId, 'Upload canceled');
      }
      uploadState = null;
    }
    if (clientSocket === socket) {
      clearInactivityTimer();
      clientSocket = null;
      sessionToken = null;
      if (callbacks.onDisconnected) {
        callbacks.onDisconnected(true);
      }
    }
  });

  socket.on('data', async (rawChunk) => {
    const chunk = Buffer.isBuffer(rawChunk) ? rawChunk : Buffer.from(rawChunk);

    if (mode === 'ws') {
      wsBuffer = Buffer.concat([wsBuffer, chunk]);
      processWsBuffer();
      return;
    }

    if (mode === 'upgrading') {
      wsBuffer = Buffer.concat([wsBuffer, chunk]);
      return;
    }

    if (mode === 'upload' && uploadState) {
      handleUploadChunk(chunk);
      return;
    }

    if (mode === 'done') {
      return;
    }

    // Accumulate HTTP headers safely (reject absurdly large header payloads)
    headerBuffer = Buffer.concat([headerBuffer, chunk]);
    if (headerBuffer.length > 64 * 1024) {
      socket.end(buildJsonResponse(431, 'Header Too Large', { error: 'Headers too large' }));
      mode = 'done';
      return;
    }

    const headerEnd = findHeaderEnd(headerBuffer);
    if (headerEnd === -1) {
      return;
    }

    const req = parseHttpHeaders(headerBuffer.slice(0, headerEnd));
    const extraBody = headerBuffer.slice(headerEnd + 4);
    headerBuffer = Buffer.alloc(0);

    await routeHttpRequest(req, extraBody);
  });

  async function routeHttpRequest(req, extraBody) {
    const upgradeHeader = (req.headers.upgrade || '').toLowerCase();

    // 1. WebSocket upgrade endpoint
    if (req.path === '/ws' && upgradeHeader === 'websocket') {
      try {
        const key = req.headers['sec-websocket-key'];
        if (!key) {
          socket.end(buildJsonResponse(400, 'Bad Request', { error: 'Missing WS key' }));
          mode = 'done';
          return;
        }
        mode = 'upgrading';
        const acceptKey = await computeAcceptKey(key);
        if (socket.destroyed) return;
        safeWrite(socket, buildWsHandshakeResponse(acceptKey));
        mode = 'ws';
        if (extraBody.length > 0) {
          wsBuffer = Buffer.concat([extraBody, wsBuffer]);
          processWsBuffer();
        } else if (wsBuffer.length > 0) {
          processWsBuffer();
        }
      } catch (e) {
        socket.destroy();
      }
      return;
    }

    mode = 'done';

    // 2. Serve the static laptop web dashboard
    if (req.method === 'GET' && (req.path === '/' || req.path === '/index.html')) {
      safeEnd(
        socket,
        buildHttpResponse(
          200,
          'OK',
          { 'Content-Type': 'text/html; charset=utf-8' },
          LAPTOP_CLIENT_HTML
        )
      );
      return;
    }

    // 3. Tiny health check endpoint
    if (req.method === 'GET' && req.path === '/health') {
      safeEnd(socket, buildJsonResponse(200, 'OK', { ok: true }));
      return;
    }

    // 3b. Silence browser favicon 404 requests
    if (req.method === 'GET' && req.path === '/favicon.ico') {
      safeEnd(socket, buildHeadersOnly(204, 'No Content'));
      return;
    }

    // 4. Phone -> Laptop file download stream
    if (req.method === 'GET' && req.path === '/download') {
      if (!sessionToken || req.query.token !== sessionToken) {
        socket.end(buildJsonResponse(401, 'Unauthorized', { error: 'Invalid session' }));
        return;
      }
      const fileInfo = getOfferedFile(req.query.id);
      if (!fileInfo) {
        socket.end(buildJsonResponse(404, 'Not Found', { error: 'File not found' }));
        return;
      }

      resetInactivityTimer();
      const downloadHeaders = {
        'Content-Type': fileInfo.mimeType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${fileInfo.name}"`,
      };
      if (fileInfo.size > 0) {
        downloadHeaders['Content-Length'] = fileInfo.size;
      }
      safeWrite(socket, buildHeadersOnly(200, 'OK', downloadHeaders));
      // Show active download progress right away even for fast small files
      if (callbacks.onTransferProgress) {
        callbacks.onTransferProgress(fileInfo.id, 5, 0);
      }

      streamFileToSocket(
        socket,
        fileInfo,
        (progress, speedMbps) => {
          resetInactivityTimer();
          if (callbacks.onTransferProgress) {
            callbacks.onTransferProgress(fileInfo.id, progress, speedMbps);
          }
        },
        () => {
          if (callbacks.onTransferComplete) {
            callbacks.onTransferComplete(fileInfo.id, fileInfo.uri);
          }
          socket.end();
        },
        (err) => {
          if (callbacks.onTransferFail) {
            callbacks.onTransferFail(fileInfo.id, err?.message || 'Download failed');
          }
          socket.destroy();
        }
      );
      return;
    }

    // 5. Phone -> Laptop clipboard image fetch
    if (req.method === 'GET' && req.path === '/clipboard-image') {
      if (!sessionToken || req.query.token !== sessionToken || !clipboardImageMeta) {
        socket.end(buildJsonResponse(404, 'Not Found', { error: 'No image available' }));
        return;
      }
      const imgHeaders = {
        'Content-Type': clipboardImageMeta.mimeType || 'image/png',
      };
      if (clipboardImageMeta.size > 0) {
        imgHeaders['Content-Length'] = clipboardImageMeta.size;
      }
      const head = buildHeadersOnly(200, 'OK', imgHeaders);
      safeWrite(socket, head);
      streamFileToSocket(
        socket,
        clipboardImageMeta,
        null,
        () => safeEnd(socket),
        () => socket.destroy()
      );
      return;
    }

    // 6. Laptop -> Phone raw binary file upload or clipboard screenshot upload
    if (
      req.method === 'POST' &&
      (req.path === '/upload' || req.path === '/upload-clipboard-image')
    ) {
      if (!sessionToken || req.query.token !== sessionToken) {
        socket.end(buildJsonResponse(401, 'Unauthorized', { error: 'Invalid session' }));
        return;
      }

      const isClipImage = req.path === '/upload-clipboard-image';
      const expectedSize = Number(req.headers['content-length'] || req.query.size || 0);
      if (isClipImage && expectedSize > SERVER_CONFIG.MAX_CLIPBOARD_IMAGE_BYTES) {
        socket.end(buildJsonResponse(413, 'Too Large', { error: 'Image exceeds 10 MB' }));
        return;
      }

      const fileName = req.query.name || (isClipImage ? `clip-${Date.now()}.png` : 'upload');
      const mimeType = req.query.mimeType || guessMimeType(fileName);
      const targetDir = isClipImage ? getClipboardDir() : getReceivedDir();
      const transferId = isClipImage ? null : generateId('recv');

      if (!isClipImage && callbacks.onTransferAdd) {
        callbacks.onTransferAdd({
          id: transferId,
          name: fileName,
          size: expectedSize,
          mimeType,
          direction: 'received',
        });
        if (callbacks.onTransferProgress) {
          callbacks.onTransferProgress(transferId, 5, 0);
        }
      }

      const writer = createUploadWriter(fileName, expectedSize, targetDir, (pct, speedMbps) => {
        resetInactivityTimer();
        if (!isClipImage && callbacks.onTransferProgress) {
          callbacks.onTransferProgress(transferId, pct, speedMbps);
        }
      });

      mode = 'upload';
      uploadState = {
        writer,
        expectedSize,
        received: 0,
        transferId,
        isClipImage,
        mimeType,
        finishing: false,
      };

      if (extraBody.length > 0) {
        handleUploadChunk(extraBody);
      } else if (expectedSize === 0) {
        handleUploadChunk(Buffer.alloc(0));
      }
      return;
    }

    socket.end(buildJsonResponse(404, 'Not Found', { error: 'Endpoint not found' }));
  }

  function handleUploadChunk(chunk) {
    if (!uploadState || uploadState.finishing) {
      return;
    }

    resetInactivityTimer();
    const state = uploadState;
    // Clamp trailing bytes if sender exceeds declared Content-Length
    let data = chunk;
    if (state.expectedSize > 0 && state.received + data.length > state.expectedSize) {
      data = data.slice(0, state.expectedSize - state.received);
    }
    state.received += data.length;
    // Avoid socket.pause()/resume() due to negative offset bug in react-native-tcp-socket@6.4.5
    state.writer.writeChunk(data);

    if (state.received >= state.expectedSize) {
      state.finishing = true;
      mode = 'done';
      state.writer
        .finish()
        .then((saved) => {
          uploadState = null;
          if (state.isClipImage) {
            clipboardImageMeta = { ...saved, mimeType: state.mimeType };
            if (callbacks.onClipboardImage) {
              callbacks.onClipboardImage(saved.uri);
            }
          } else {
            if (callbacks.onTransferComplete) {
              callbacks.onTransferComplete(state.transferId, saved.uri);
            }
            sendWs({ type: WS_MSG.FILE_RECEIVED, id: state.transferId, name: saved.name });
          }
          safeEnd(socket, buildJsonResponse(200, 'OK', { ok: true, name: saved.name }));
        })
        .catch((err) => {
          state.writer.abort();
          uploadState = null;
          if (!state.isClipImage && callbacks.onTransferFail) {
            callbacks.onTransferFail(state.transferId, err?.message || 'Save failed');
          }
          safeEnd(socket, buildJsonResponse(500, 'Server Error', { error: 'Save failed' }));
        });
    }
  }

  function processWsBuffer() {
    while (wsBuffer.length > 0) {
      if (wsBuffer.length > MAX_WS_PAYLOAD_BYTES) {
        socket.destroy();
        return;
      }
      const frame = decodeWsFrame(wsBuffer);
      if (!frame) {
        return;
      }
      wsBuffer = wsBuffer.slice(frame.totalLength);

      // Handle close frame (0x8)
      if (frame.opcode === 0x8) {
        safeWrite(socket, encodeWsFrame('', 0x8));
        safeEnd(socket);
        return;
      }

      // Handle ping frame (0x9) with pong (0xA)
      if (frame.opcode === 0x9) {
        safeWrite(socket, encodeWsFrame(frame.payload, 0xA));
        continue;
      }

      // Handle JSON text frame (0x1)
      if (frame.opcode === 0x1) {
        let msg;
        try {
          msg = JSON.parse(frame.payload.toString('utf8'));
        } catch (e) {
          continue;
        }
        handleWsMessage(msg);
      }
    }
  }

  function handleWsMessage(msg) {
    if (!msg || !msg.type) {
      return;
    }

    // Require PIN authentication before accepting any other message
    if (msg.type === WS_MSG.AUTH) {
      if (clientSocket && clientSocket !== socket) {
        safeWrite(
          socket,
          encodeWsJson({
            type: WS_MSG.BUSY,
            message: 'Another device is already connected.',
          })
        );
        safeEnd(socket);
        return;
      }

      if (String(msg.pin || '').trim() !== currentPin) {
        wrongPinAttempts += 1;
        const locked = wrongPinAttempts >= SERVER_CONFIG.MAX_PIN_ATTEMPTS;
        safeWrite(
          socket,
          encodeWsJson({
            type: WS_MSG.AUTH_ERROR,
            message: locked
              ? 'Too many wrong attempts. Restart sharing on your phone.'
              : 'Incorrect PIN. Check your phone and try again.',
          })
        );
        if (locked) {
          safeEnd(socket);
        }
        return;
      }

      wrongPinAttempts = 0;
      clientSocket = socket;
      sessionToken = generateToken(16, Crypto.getRandomBytes);
      resetInactivityTimer();

      safeWrite(socket, encodeWsJson({ type: WS_MSG.AUTH_OK, token: sessionToken }));
      if (callbacks.onConnected) {
        callbacks.onConnected({
          sessionToken,
          deviceName: msg.deviceName || 'Laptop Browser',
        });
      }
      return;
    }

    // Reject unauthenticated messages
    if (socket !== clientSocket || !sessionToken) {
      return;
    }

    resetInactivityTimer();
    if (callbacks.onActivity) {
      callbacks.onActivity();
    }

    if (msg.type === WS_MSG.PING) {
      safeWrite(socket, encodeWsJson({ type: WS_MSG.PONG }));
      return;
    }

    if (msg.type === WS_MSG.CLIPBOARD_TEXT) {
      if (callbacks.onClipboardText) {
        callbacks.onClipboardText(String(msg.text || ''), {
          addToHistory: msg.addToHistory !== false,
          id: msg.id || null,
        });
      }
      return;
    }

    if (msg.type === WS_MSG.CLIPBOARD_CLEAR) {
      if (callbacks.onClipboardClear) {
        callbacks.onClipboardClear();
      }
      return;
    }

    if (msg.type === WS_MSG.CLIPBOARD_IMAGE_CLEAR) {
      clipboardImageMeta = null;
      if (callbacks.onClipboardImageClear) {
        callbacks.onClipboardImageClear();
      }
      return;
    }

    if (msg.type === WS_MSG.CLIPBOARD_CLIP_REMOVE) {
      if (callbacks.onClipboardClipRemove) {
        callbacks.onClipboardClipRemove(String(msg.id || ''));
      }
      return;
    }

    if (msg.type === WS_MSG.CLIPBOARD_HISTORY_CLEAR) {
      if (callbacks.onClipboardHistoryClear) {
        callbacks.onClipboardHistoryClear();
      }
      return;
    }

    if (msg.type === WS_MSG.DISCONNECT) {
      disconnectClient(true);
    }
  }
}
