import { Buffer } from 'buffer';

const HEADER_SEPARATOR = Buffer.from('\r\n\r\n');

// Find the byte index where HTTP headers end (\r\n\r\n), or -1 if incomplete
export function findHeaderEnd(buffer) {
  if (!buffer || buffer.length === 0) {
    return -1;
  }
  return buffer.indexOf(HEADER_SEPARATOR);
}

// Safely decode URL query values without crashing on malformed percent strings
function safeDecode(value) {
  try {
    return decodeURIComponent(String(value || '').replace(/\+/g, ' '));
  } catch (e) {
    return String(value || '');
  }
}

// Parse raw HTTP header bytes into method, path, query map, and lowercase headers
export function parseHttpHeaders(headerBuffer) {
  // Ensure Buffer methods exist even if a plain Uint8Array is passed on Hermes
  const safeBuffer = Buffer.isBuffer(headerBuffer) ? headerBuffer : Buffer.from(headerBuffer);
  const text = safeBuffer.toString('utf8');
  const lines = text.split(/\r?\n/);
  const requestLine = (lines[0] || '').trim();
  const [method = 'GET', rawTarget = '/'] = requestLine.split(/\s+/);

  const qIndex = rawTarget.indexOf('?');
  const path = qIndex === -1 ? rawTarget : rawTarget.slice(0, qIndex);
  const queryString = qIndex === -1 ? '' : rawTarget.slice(qIndex + 1);

  const query = {};
  if (queryString) {
    const pairs = queryString.split('&');
    for (const pair of pairs) {
      if (!pair) continue;
      const eq = pair.indexOf('=');
      if (eq === -1) {
        query[safeDecode(pair)] = '';
      } else {
        query[safeDecode(pair.slice(0, eq))] = safeDecode(pair.slice(eq + 1));
      }
    }
  }

  const headers = {};
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const val = line.slice(colon + 1).trim();
    headers[key] = val;
  }

  return { method: method.toUpperCase(), path, query, headers };
}

// Build HTTP headers only (used before streaming file download chunks)
export function buildHeadersOnly(statusCode, statusText, extraHeaders = {}) {
  const lines = [`HTTP/1.1 ${statusCode} ${statusText}`];
  const entries = Object.entries({
    'Cache-Control': 'no-store',
    Connection: 'close',
    ...extraHeaders,
  });

  for (const [key, value] of entries) {
    lines.push(`${key}: ${value}`);
  }
  return Buffer.from(`${lines.join('\r\n')}\r\n\r\n`, 'utf8');
}

// Build a complete HTTP/1.1 response Buffer with Content-Length
export function buildHttpResponse(statusCode, statusText, extraHeaders = {}, body = '') {
  const bodyBuffer = Buffer.isBuffer(body) ? body : Buffer.from(String(body), 'utf8');
  const head = buildHeadersOnly(statusCode, statusText, {
    ...extraHeaders,
    'Content-Length': bodyBuffer.length,
  });
  return Buffer.concat([head, bodyBuffer]);
}

// Convenience helper for JSON API responses
export function buildJsonResponse(statusCode, statusText, data) {
  return buildHttpResponse(
    statusCode,
    statusText,
    { 'Content-Type': 'application/json; charset=utf-8' },
    JSON.stringify(data)
  );
}
