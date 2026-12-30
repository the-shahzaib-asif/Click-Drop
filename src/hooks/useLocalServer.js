import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { ToastBanner } from '../components';
import { CLIPBOARD_SOURCE, CONNECTION_STATUS, TRANSFER_DIRECTION } from '../config/constants';
import {
  clearClipboard,
  setClipboardImage,
  setClipboardText,
} from '../slices/clipboard/clipboardSlice';
import {
  resetSession,
  setConnected,
  setDisconnected,
  setSessionError,
  startWaiting,
  touchActivity,
} from '../slices/session/sessionSlice';
import {
  addTransferItem,
  clearTransfers,
  completeTransfer,
  failTransfer,
  updateTransferProgress,
} from '../slices/transfer/transferSlice';
import {
  copyTextToPhoneClipboard,
  readPhoneClipboardText,
} from '../services/clipboard/clipboardService';
import {
  detectLocalIp,
  disconnectClient,
  isClientConnected,
  isServerRunning,
  notifyFileOffer,
  sendClipboardImageToLaptop,
  sendClipboardTextToLaptop,
  setServerCallbacks,
  startLocalServer,
  stopLocalServer,
} from '../services/server/localServer';
import {
  clearOfferedFiles,
  openReceivedFile,
  pickFileToShare,
  pickImageToShare,
  shareReceivedFile,
} from '../services/transfer/fileTransferService';

const ServerContext = createContext(null);
const KEEP_AWAKE_TAG = 'click-and-drop-session';

export function ServerProvider({ navigationRef, children }) {
  const dispatch = useDispatch();
  const session = useSelector((state) => state.session);

  const [toast, setToast] = useState({ message: '', type: 'info' });
  const [isFallbackIp, setIsFallbackIp] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const toastTimerRef = useRef(null);
  const lastClipRef = useRef('');
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast({ message: '', type: 'info' });
    }, 2600);
  }, []);

  const navigateSafe = useCallback(
    (routeName) => {
      if (navigationRef && navigationRef.isReady()) {
        const current = navigationRef.getCurrentRoute()?.name;
        if (current !== routeName) {
          navigationRef.reset({ index: 0, routes: [{ name: routeName }] });
        }
      }
    },
    [navigationRef]
  );

  // Wire all TCP / HTTP / WebSocket events straight into Redux state
  useEffect(() => {
    setServerCallbacks({
      onConnected: ({ sessionToken, deviceName }) => {
        dispatch(setConnected({ sessionToken, deviceName }));
        showToast(`${deviceName} connected`, 'success');
        navigateSafe('MainTabs');
      },
      onDisconnected: (keepWaiting) => {
        dispatch(setDisconnected({ keepWaiting }));
        if (keepWaiting && isServerRunning()) {
          showToast('Laptop disconnected — ready to reconnect', 'info');
          navigateSafe('Connect');
        }
      },
      onTransferAdd: (item) => {
        dispatch(addTransferItem(item));
      },
      onTransferProgress: (id, progress, speedMbps) => {
        dispatch(updateTransferProgress({ id, progress, speedMbps }));
      },
      onTransferComplete: (id, localUri) => {
        dispatch(completeTransfer({ id, localUri }));
        showToast('File transfer complete', 'success');
      },
      onTransferFail: (id, error) => {
        dispatch(failTransfer({ id, error }));
        showToast(error || 'Transfer failed', 'error');
      },
      onClipboardText: (text) => {
        lastClipRef.current = text;
        dispatch(setClipboardText({ text, source: CLIPBOARD_SOURCE.LAPTOP }));
        copyTextToPhoneClipboard(text);
        showToast('Clipboard synced from laptop', 'info');
      },
      onClipboardImage: (imageUri) => {
        dispatch(setClipboardImage({ imageUri, source: CLIPBOARD_SOURCE.LAPTOP }));
        showToast('Screenshot received from laptop', 'success');
      },
      onActivity: () => {
        dispatch(touchActivity());
      },
      onError: (message) => {
        dispatch(setSessionError(message));
        showToast(message || 'Server error', 'error');
      },
      onToast: showToast,
    });

    return () => {
      setServerCallbacks({});
      stopLocalServer();
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, [dispatch, navigateSafe, showToast]);

  // Keep phone screen awake while waiting for a laptop or actively connected
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const active =
      session.status === CONNECTION_STATUS.WAITING ||
      session.status === CONNECTION_STATUS.CONNECTED;

    if (active) {
      activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    } else {
      try {
        Promise.resolve(deactivateKeepAwake(KEEP_AWAKE_TAG)).catch(() => {});
      } catch (e) {}
    }
  }, [session.status]);

  // Auto-read phone clipboard whenever the app returns to foreground during a session
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (nextState) => {
      if (nextState !== 'active' || !isClientConnected()) {
        return;
      }
      const clipText = await readPhoneClipboardText();
      if (clipText && clipText !== lastClipRef.current) {
        lastClipRef.current = clipText;
        dispatch(setClipboardText({ text: clipText, source: CLIPBOARD_SOURCE.PHONE }));
        sendClipboardTextToLaptop(clipText);
        showToast('Copied text sent to laptop', 'info');
      }
    });

    return () => sub.remove();
  }, [dispatch, showToast]);

  const startServer = useCallback(async () => {
    if (isStarting) return;
    setIsStarting(true);
    try {
      const result = await startLocalServer();
      setIsFallbackIp(Boolean(result.isFallback));
      dispatch(
        startWaiting({
          ipAddress: result.ipAddress,
          port: result.port,
          pin: result.pin,
        })
      );
      showToast(
        result.isFallback
          ? 'Server started (check WiFi / Hotspot IP)'
          : 'Server is live! Ready to connect',
        result.isFallback ? 'info' : 'success'
      );
    } catch (err) {
      const msg = err?.message || 'Unable to start server';
      dispatch(setSessionError(msg));
      showToast(msg, 'error');
    } finally {
      setIsStarting(false);
    }
  }, [dispatch, isStarting, showToast]);

  const stopServer = useCallback(async () => {
    await stopLocalServer();
    clearOfferedFiles();
    dispatch(clearTransfers());
    dispatch(clearClipboard());
    dispatch(resetSession());
    lastClipRef.current = '';
    setIsFallbackIp(false);
    showToast('Server stopped', 'info');
  }, [dispatch, showToast]);

  const endClientSession = useCallback(async () => {
    disconnectClient(false);
    clearOfferedFiles();
    await stopLocalServer();
    dispatch(clearTransfers());
    dispatch(clearClipboard());
    dispatch(resetSession());
    lastClipRef.current = '';
    showToast('Session ended', 'info');
    navigateSafe('Connect');
  }, [dispatch, navigateSafe, showToast]);

  const refreshIp = useCallback(async () => {
    const { ipAddress, isFallback } = await detectLocalIp();
    setIsFallbackIp(Boolean(isFallback));
    const current = sessionRef.current;
    if (current.status === CONNECTION_STATUS.WAITING) {
      dispatch(
        startWaiting({
          ipAddress,
          port: current.port,
          pin: current.pin,
        })
      );
    }
    showToast(
      isFallback ? 'Using hotspot IP 192.168.43.1' : `Detected IP: ${ipAddress}`,
      'info'
    );
  }, [dispatch, showToast]);

  const pickAndSendFile = useCallback(async () => {
    try {
      const fileInfo = await pickFileToShare();
      if (!fileInfo) return;

      dispatch(
        addTransferItem({
          id: fileInfo.id,
          name: fileInfo.name,
          size: fileInfo.size,
          mimeType: fileInfo.mimeType,
          direction: TRANSFER_DIRECTION.SENT,
          localUri: fileInfo.uri,
        })
      );

      const sent = notifyFileOffer(fileInfo);
      if (sent) {
        showToast(`Offered ${fileInfo.name} to laptop`, 'success');
      } else {
        showToast('No laptop connected yet', 'error');
      }
    } catch (err) {
      showToast(err?.message || 'Could not pick file', 'error');
    }
  }, [dispatch, showToast]);

  const pickAndSendClipboardImage = useCallback(async () => {
    try {
      const img = await pickImageToShare();
      if (!img) return;
      dispatch(setClipboardImage({ imageUri: img.uri, source: CLIPBOARD_SOURCE.PHONE }));
      const sent = sendClipboardImageToLaptop(img);
      showToast(
        sent ? 'Image sent to laptop clipboard' : 'Connect a laptop first',
        sent ? 'success' : 'info'
      );
    } catch (err) {
      showToast('Could not pick image', 'error');
    }
  }, [dispatch, showToast]);

  const sendClipboardText = useCallback(
    (text) => {
      const clean = String(text || '').trim();
      if (!clean) {
        showToast('Type or paste text first', 'info');
        return false;
      }
      lastClipRef.current = clean;
      dispatch(setClipboardText({ text: clean, source: CLIPBOARD_SOURCE.PHONE }));
      const sent = sendClipboardTextToLaptop(clean);
      showToast(
        sent ? 'Sent text to laptop' : 'Saved locally (connect laptop to sync)',
        sent ? 'success' : 'info'
      );
      return true;
    },
    [dispatch, showToast]
  );

  const pasteFromPhoneClipboard = useCallback(async () => {
    const text = await readPhoneClipboardText();
    if (!text) {
      showToast('Phone clipboard is empty', 'info');
    }
    return text;
  }, [showToast]);

  const copyToPhoneClipboard = useCallback(
    async (text) => {
      const ok = await copyTextToPhoneClipboard(text);
      showToast(ok ? 'Copied to clipboard' : 'Nothing to copy', ok ? 'success' : 'info');
      return ok;
    },
    [showToast]
  );

  const openFile = useCallback(
    async (item) => {
      if (!item || !item.localUri) {
        showToast('File not saved locally yet', 'info');
        return;
      }
      const ok = await openReceivedFile(item.localUri, item.mimeType);
      if (!ok) {
        showToast('No app found to open this file', 'error');
      }
    },
    [showToast]
  );

  const shareFile = useCallback(
    async (item) => {
      if (!item || !item.localUri) return;
      const ok = await shareReceivedFile(item.localUri, item.mimeType);
      if (!ok) {
        showToast('Sharing not available on this device', 'error');
      }
    },
    [showToast]
  );

  const value = {
    isFallbackIp,
    isStarting,
    startServer,
    stopServer,
    endClientSession,
    refreshIp,
    pickAndSendFile,
    pickAndSendClipboardImage,
    sendClipboardText,
    pasteFromPhoneClipboard,
    copyToPhoneClipboard,
    openFile,
    shareFile,
    showToast,
  };

  return (
    <ServerContext.Provider value={value}>
      {children}
      <ToastBanner message={toast.message} type={toast.type} />
    </ServerContext.Provider>
  );
}

// Hook for any screen to trigger real server, file, and clipboard actions
export function useServer() {
  const ctx = useContext(ServerContext);
  if (!ctx) {
    throw new Error('useServer must be used inside ServerProvider');
  }
  return ctx;
}
