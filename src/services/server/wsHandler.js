import { Buffer } from 'buffer';
import * as Crypto from 'expo-crypto';
import { WS_MAGIC_GUID } from '../../config/constants';

// Compute RFC 6455 Sec-WebSocket-Accept value using SHA-1 + Base64
export async function computeAcceptKey(secWebSocketKey) {
  const input = `${String(secWebSocketKey || '').trim()}${WS_MAGIC_GUID}`;
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA1, input, {
    encoding: Crypto.CryptoEncoding.BASE64,
  });
}

// Build the HTTP 101 Switching Protocols response for WebSocket upgrade
export function buildWsHandshakeResponse(acceptKey) {
  return [
    'HTTP/1.1 101 Switching Protocols',
    'Upgrade: websocket',
    'Connection: Upgrade',
    `Sec-WebSocket-Accept: ${acceptKey}`,
    '',
    '',
  ].join('\r\n');
}

// Decode one WebSocket frame from buffer; returns null if more TCP bytes are needed
export function decodeWsFrame(buffer) {
  if (!buffer || buffer.length < 2) {
    return null;
  }
  // Ensure real Buffer methods exist on Hermes (buffer@6.0.3 subarray returns plain Uint8Array)
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);

  const firstByte = buf[0];
  const secondByte = buf[1];
  const fin = (firstByte & 0x80) !== 0;
  const opcode = firstByte & 0x0f;
  const isMasked = (secondByte & 0x80) !== 0;

  let payloadLength = secondByte & 0x7f;
  let offset = 2;

  if (payloadLength === 126) {
    if (buf.length < 4) return null;
    payloadLength = buf.readUInt16BE(2);
    offset = 4;
  } else if (payloadLength === 127) {
    if (buf.length < 10) return null;
    // Read 64-bit length safely (JS numbers handle up to 2^53 accurately)
    const high = buf.readUInt32BE(2);
    const low = buf.readUInt32BE(6);
    payloadLength = high * 4294967296 + low;
    offset = 10;
  }

  let maskKey = null;
  if (isMasked) {
    if (buf.length < offset + 4) return null;
    maskKey = buf.slice(offset, offset + 4);
    offset += 4;
  }

  const totalLength = offset + payloadLength;
  if (buf.length < totalLength) {
    return null;
  }

  const payload = Buffer.from(buf.slice(offset, totalLength));
  if (isMasked && maskKey) {
    // XOR every client byte with the 4-byte masking key per RFC 6455
    for (let i = 0; i < payload.length; i += 1) {
      payload[i] ^= maskKey[i % 4];
    }
  }

  return { opcode, fin, payload, totalLength };
}

// Encode a server-to-client unmasked WebSocket frame (text=0x1, close=0x8, pong=0xA)
export function encodeWsFrame(data = '', opcode = 0x1) {
  const payload = Buffer.isBuffer(data) ? data : Buffer.from(String(data), 'utf8');
  const length = payload.length;
  let header;

  if (length < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = length;
  } else if (length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(length, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeUInt32BE(Math.floor(length / 4294967296), 2);
    header.writeUInt32BE(length >>> 0, 6);
  }

  return Buffer.concat([header, payload]);
}

// Convenience helper to send small JSON events over WebSocket
export function encodeWsJson(message) {
  return encodeWsFrame(JSON.stringify(message), 0x1);
}
