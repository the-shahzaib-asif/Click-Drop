import { Alert, Platform } from 'react-native';

// Show a simple popup message that works on both Android and Web preview.
export function showAlert(title, message) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.alert) {
      window.alert(message ? `${title}\n\n${message}` : title);
    }
    return;
  }
  Alert.alert(title, message);
}

// Show a Yes/Cancel confirmation dialog that works on both Android and Web.
export function showConfirm(title, message, confirmLabel, onConfirm) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm) {
      const ok = window.confirm(message ? `${title}\n\n${message}` : title);
      if (ok && onConfirm) {
        onConfirm();
      }
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel || 'Confirm', style: 'destructive', onPress: onConfirm },
  ]);
}
