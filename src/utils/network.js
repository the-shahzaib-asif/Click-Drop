// Check if an IPv4 string belongs to a local WiFi or hotspot private range
export function isPrivateIpv4(ip) {
  if (!ip || typeof ip !== 'string') {
    return false;
  }
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return false;
  }
  if (parts[0] === 192 && parts[1] === 168) return true;
  if (parts[0] === 10) return true;
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  return false;
}

// Generate a random numeric pairing PIN of the requested length
export function generatePin(length = 6, randomBytesFn) {
  let pin = '';
  const bytes = randomBytesFn ? randomBytesFn(length) : null;

  for (let i = 0; i < length; i += 1) {
    const raw = bytes ? bytes[i] : Math.floor(Math.random() * 256);
    pin += String(raw % 10);
  }
  return pin;
}

// Generate a random hex session token for authenticating HTTP and WS requests
export function generateToken(byteCount = 16, randomBytesFn) {
  const bytes = randomBytesFn ? randomBytesFn(byteCount) : null;
  let token = '';

  for (let i = 0; i < byteCount; i += 1) {
    const value = bytes ? bytes[i] : Math.floor(Math.random() * 256);
    token += value.toString(16).padStart(2, '0');
  }
  return token;
}

// Generate a short unique ID for transfer items and clipboard entries
export function generateId(prefix = 'id') {
  const rand = Math.floor(Math.random() * 1000000)
    .toString(36)
    .padStart(4, '0');
  return `${prefix}-${Date.now()}-${rand}`;
}
