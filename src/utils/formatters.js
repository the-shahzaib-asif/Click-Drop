import { Colors } from '../theme';

// Convert raw bytes into readable B, KB, MB, or GB text
export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) {
    return '0 KB';
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  const mb = kb / 1024;
  if (mb < 1024) {
    return `${mb.toFixed(2)} MB`;
  }
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

// Format a timestamp (ms) into short local time like "03:25 PM"
export function formatTime(timestamp) {
  if (!timestamp) {
    return '';
  }
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Format transfer speed in MB/s
export function formatSpeed(speedMbps) {
  const value = Number(speedMbps) || 0;
  if (value <= 0) {
    return '0.0 MB/s';
  }
  return `${value.toFixed(1)} MB/s`;
}

// Remove unsafe path characters so incoming files cannot escape the app folder
export function sanitizeFileName(rawName) {
  const cleaned = String(rawName || 'file')
    .replace(/[/\\?%*:|"<>]/g, '_')
    .replace(/\.{2,}/g, '.')
    .trim();
  if (!cleaned) {
    return `file_${Date.now()}`;
  }
  return cleaned.slice(0, 120);
}

// Pick an icon and color badge based on file extension or MIME type
export function getFileVisual(name = '', mimeType = '') {
  const lower = `${name} ${mimeType}`.toLowerCase();

  if (lower.includes('.pdf') || lower.includes('pdf')) {
    return { icon: 'document-text', color: Colors.pdf, bg: Colors.pdfBg, label: 'PDF' };
  }
  if (
    lower.includes('image/') ||
    /\.(png|jpg|jpeg|webp|gif|bmp|heic)/.test(lower)
  ) {
    return { icon: 'image', color: Colors.image, bg: Colors.imageBg, label: 'IMG' };
  }
  if (lower.includes('video/') || /\.(mp4|mov|mkv|avi|webm)/.test(lower)) {
    return { icon: 'videocam', color: Colors.video, bg: Colors.videoBg, label: 'VID' };
  }
  if (lower.includes('audio/') || /\.(mp3|wav|m4a|ogg|flac)/.test(lower)) {
    return { icon: 'musical-notes', color: Colors.audio, bg: Colors.audioBg, label: 'AUD' };
  }
  if (/\.(zip|rar|7z|tar|gz)/.test(lower) || lower.includes('zip')) {
    return { icon: 'archive', color: Colors.archive, bg: Colors.archiveBg, label: 'ZIP' };
  }
  return { icon: 'document', color: Colors.doc, bg: Colors.docBg, label: 'FILE' };
}

// Guess MIME type from filename when browser or picker leaves it empty
export function guessMimeType(fileName = '') {
  const lower = String(fileName).toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.mp4')) return 'video/mp4';
  if (lower.endsWith('.mp3')) return 'audio/mpeg';
  if (lower.endsWith('.txt')) return 'text/plain';
  if (lower.endsWith('.zip')) return 'application/zip';
  if (lower.endsWith('.json')) return 'application/json';
  return 'application/octet-stream';
}
