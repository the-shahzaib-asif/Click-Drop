import { Buffer } from 'buffer';
import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, FileMode, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { SERVER_CONFIG } from '../../config/constants';
import { guessMimeType, sanitizeFileName } from '../../utils/formatters';
import { generateId } from '../../utils/network';

// Keeps metadata for files offered from the phone during the current session
const offeredFiles = new Map();

// Wait for TCP socket drain when outgoing buffer is temporarily full
function waitForDrain(socket) {
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      socket.removeListener('drain', done);
      socket.removeListener('close', done);
      socket.removeListener('error', done);
      resolve();
    };
    socket.once('drain', done);
    socket.once('close', done);
    socket.once('error', done);
  });
}

// Ensure and return the app directory where received files are saved
export function getReceivedDir() {
  const dir = new Directory(Paths.document, 'received');
  dir.create({ intermediates: true, idempotent: true });
  return dir;
}

// Ensure and return the cache directory for shared clipboard images
export function getClipboardDir() {
  const dir = new Directory(Paths.cache, 'clipboard');
  dir.create({ intermediates: true, idempotent: true });
  return dir;
}

// Open native file picker and register chosen file for HTTP download
export async function pickFileToShare(mimeFilter = '*/*') {
  const result = await DocumentPicker.getDocumentAsync({
    type: mimeFilter,
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  let fileSize = Number(asset.size) || 0;
  // Fall back to reading native file size when picker omits asset.size
  if (fileSize <= 0 && Platform.OS !== 'web') {
    try {
      const nativeFile = new File(asset.uri);
      if (nativeFile.exists && nativeFile.size) {
        fileSize = Number(nativeFile.size) || 0;
      }
    } catch (e) {}
  }

  const fileInfo = {
    id: generateId('file'),
    name: sanitizeFileName(asset.name || 'file'),
    size: fileSize,
    mimeType: asset.mimeType || guessMimeType(asset.name),
    uri: asset.uri,
  };

  offeredFiles.set(fileInfo.id, fileInfo);
  return fileInfo;
}

// Open native picker restricted to images (for clipboard screenshot sharing)
export async function pickImageToShare() {
  return pickFileToShare('image/*');
}

export function getOfferedFile(id) {
  return offeredFiles.get(id) || null;
}

export function clearOfferedFiles() {
  offeredFiles.clear();
}

// Stream a local file to a TCP socket in 64 KB chunks without RAM spikes
export async function streamFileToSocket(socket, fileInfo, onProgress, onDone, onError) {
  let handle = null;
  let aborted = false;

  const markAbort = () => {
    aborted = true;
  };
  socket.once('close', markAbort);
  socket.once('error', markAbort);

  try {
    const file = new File(fileInfo.uri);
    handle = file.open(FileMode.ReadOnly);

    const totalSize = Number(fileInfo.size) || Number(handle.size) || 0;
    const startTime = Date.now();
    let sentBytes = 0;
    let lastReport = 0;

    while (!aborted) {
      const chunk = await handle.readBytes(SERVER_CONFIG.CHUNK_SIZE_BYTES);
      if (!chunk || chunk.length === 0) {
        break;
      }

      if (aborted || socket.destroyed) {
        break;
      }
      const buf = Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength);
      let canContinue = true;
      try {
        canContinue = socket.write(buf);
      } catch (writeErr) {
        aborted = true;
        break;
      }
      sentBytes += buf.length;

      const now = Date.now();
      if (onProgress && (now - lastReport >= SERVER_CONFIG.PROGRESS_THROTTLE_MS || sentBytes === totalSize)) {
        lastReport = now;
        const seconds = Math.max(0.05, (now - startTime) / 1000);
        const speedMbps = sentBytes / (1024 * 1024) / seconds;
        const pct = totalSize > 0 ? Math.min(100, Math.round((sentBytes / totalSize) * 100)) : 50;
        onProgress(pct, speedMbps);
      }

      if (!canContinue && !aborted) {
        await waitForDrain(socket);
      }
    }

    if (!aborted && onDone) {
      onDone();
    }
  } catch (err) {
    if (onError) onError(err);
  } finally {
    socket.removeListener('close', markAbort);
    socket.removeListener('error', markAbort);
    if (handle) {
      try {
        handle.close();
      } catch (e) {}
    }
  }
}

// Create a sequential streaming file writer for incoming HTTP POST uploads
export function createUploadWriter(rawFileName, expectedSize, targetDir, onProgress) {
  let safeName = sanitizeFileName(rawFileName);
  let targetFile = new File(targetDir, safeName);

  // Prefix with timestamp if a file with the same name already exists
  if (targetFile.exists) {
    safeName = `${Date.now()}_${safeName}`;
    targetFile = new File(targetDir, safeName);
  }

  targetFile.create({ intermediates: true, overwrite: true });
  const handle = targetFile.open(FileMode.WriteOnly);

  const startTime = Date.now();
  let bytesWritten = 0;
  let lastReport = 0;
  let closed = false;
  let writeError = null;
  let writeChain = Promise.resolve();

  function writeChunk(buffer) {
    if (!buffer || buffer.length === 0 || closed || writeError) {
      return writeChain;
    }

    const bytes = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    // Copy bytes so reused socket buffers cannot overwrite queued chunks
    const copy = new Uint8Array(bytes.length);
    copy.set(bytes);

    writeChain = writeChain
      .then(async () => {
        if (closed || writeError) return;
        await handle.writeBytes(copy);
        bytesWritten += copy.length;

        const now = Date.now();
        if (onProgress && (now - lastReport >= SERVER_CONFIG.PROGRESS_THROTTLE_MS || bytesWritten === expectedSize)) {
          lastReport = now;
          const seconds = Math.max(0.05, (now - startTime) / 1000);
          const speedMbps = bytesWritten / (1024 * 1024) / seconds;
          const pct = expectedSize > 0 ? Math.min(100, Math.round((bytesWritten / expectedSize) * 100)) : 50;
          onProgress(pct, speedMbps);
        }
      })
      .catch((err) => {
        writeError = err;
      });

    return writeChain;
  }

  async function finish() {
    await writeChain;
    if (writeError) {
      throw writeError;
    }
    if (!closed) {
      closed = true;
      handle.close();
    }
    return {
      uri: targetFile.uri,
      name: safeName,
      size: bytesWritten,
    };
  }

  function abort() {
    if (closed) return;
    closed = true;
    try {
      handle.close();
    } catch (e) {}
    try {
      if (targetFile.exists) {
        targetFile.delete();
      }
    } catch (e) {}
  }

  return {
    writeChunk,
    finish,
    abort,
    getUri: () => targetFile.uri,
  };
}

// Open a received file with Android viewer, falling back to Share sheet
export async function openReceivedFile(uri, mimeType) {
  if (!uri || Platform.OS === 'web') {
    return false;
  }

  try {
    const file = new File(uri);
    await file.preview({ mimeType: mimeType || undefined });
    return true;
  } catch (e) {
    // Fallback to native Share sheet if no default viewer app exists
    try {
      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(uri, { mimeType: mimeType || undefined });
        return true;
      }
    } catch (shareErr) {}
    return false;
  }
}

// Open native Android share menu for any saved file
export async function shareReceivedFile(uri, mimeType) {
  if (!uri || Platform.OS === 'web') {
    return false;
  }
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    return false;
  }
  await Sharing.shareAsync(uri, { mimeType: mimeType || undefined });
  return true;
}
