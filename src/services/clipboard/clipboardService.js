import * as Clipboard from 'expo-clipboard';
import { File } from 'expo-file-system';

// Read plain text from Android clipboard safely when app opens or resumes
export async function readPhoneClipboardText() {
  try {
    const hasText = await Clipboard.hasStringAsync();
    if (!hasText) {
      return '';
    }
    return await Clipboard.getStringAsync();
  } catch (e) {
    return '';
  }
}

// Write plain text to Android clipboard
export async function copyTextToPhoneClipboard(text) {
  try {
    if (!text) return false;
    return await Clipboard.setStringAsync(String(text));
  } catch (e) {
    return false;
  }
}

// Copy an image URI to clipboard on devices that support image clipboard
export async function copyImageToPhoneClipboard(uri) {
  try {
    if (!uri) return false;
    const file = new File(uri);
    const base64 = await file.base64();
    await Clipboard.setImageAsync(base64);
    return true;
  } catch (e) {
    return false;
  }
}
