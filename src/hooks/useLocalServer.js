import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { ToastBanner } from '../components';
import { CLIPBOARD_SOURCE, CONNECTION_STATUS, TRANSFER_DIRECTION } from '../config/constants';
import {
  clearClipboard,
  clearClipboardHistory,
  removeClipboardHistoryItem,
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
  sendClipHistoryClearToLaptop,
  sendClipRemoveToLaptop,
  sendClipboardClearToLaptop,
  sendClipboardImageClearToLaptop,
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
import { generateId } from '../utils/network';

const ServerContext = createContext(null);
const KEEP_AWAKE_TAG = 'click-and-drop-session';

export function ServerProvider({ navigationRef, children }) {
  const dispatch = useDispatch();
  const session = useSelector((state) => state.session);

  const [toast, setToast] = useState({ message: '', type: 'info' });
  const [isFallbackIp, setIsFallbackIp] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isPickingFile, setIsPickingFile] = useState(false);
  const [isPickingImage, setIsPickingImage] = useState(false);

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
      onClipboardText: (text, meta = {}) => {
        const addToHistory = meta.addToHistory !== false;
        lastClipRef.current = text;
        dispatch(
          setClipboardText({
            text,
            source: CLIPBOARD_SOURCE.LAPTOP,
            addToHistory,
            id: meta.id || null,
            isRemote: true,
          })
        );
        // Only overwrite Android OS clipboard on explicit send/paste, not live typing
        if (addToHistory && text.trim()) {
          copyTextToPhoneClipboard(text);
          showToast('Clipboard synced from laptop', 'info');
        }
      },
      onClipboardClear: () => {
        lastClipRef.current = '';
        dispatch(
          setClipboardText({
            text: '',
            source: null,
            addToHistory: false,
            isRemote: true,
          })
        );
      },
      onClipboardImage: (imageUri) => {
        dispatch(setClipboardImage({ imageUri, source: CLIPBOARD_SOURCE.LAPTOP }));
        showToast('Screenshot received from laptop', 'success');
      },
      onClipboardImageClear: () => {
        dispatch(setClipboardImage({ imageUri: null, source: null }));
      },
      onClipboardClipRemove: (id) => {
        dispatch(removeClipboardHistoryItem(id));
      },
      onClipboardHistoryClear: () => {
        dispatch(clearClipboardHistory());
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
        const clipId = generateId('clip');
        lastClipRef.current = clipText;
        dispatch(
          setClipboardText({
            text: clipText,
            source: CLIPBOARD_SOURCE.PHONE,
            addToHistory: true,
            id: clipId,
            isRemote: true,
          })
        );
        sendClipboardTextToLaptop(clipText, { addToHistory: true, id: clipId });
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
    if (isPickingFile) return;
    setIsPickingFile(true);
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
        showToast(`Ready on laptop: ${fileInfo.name}`, 'success');
      } else {
        showToast('No laptop connected yet', 'error');
      }
    } catch (err) {
      showToast(err?.message || 'Could not pick file', 'error');
    } finally {
      setIsPickingFile(false);
    }
  }, [dispatch, isPickingFile, showToast]);

  const pickAndSendClipboardImage = useCallback(async () => {
    if (isPickingImage) return;
    setIsPickingImage(true);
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
    } finally {
      setIsPickingImage(false);
    }
  }, [dispatch, isPickingImage, showToast]);

  // Stream live typed text to laptop without cluttering history or OS clipboard
  const syncLiveClipboardText = useCallback(
    (text) => {
      const next = String(text || '');
      lastClipRef.current = next;
      dispatch(
        setClipboardText({
          text: next,
          source: CLIPBOARD_SOURCE.PHONE,
          addToHistory: false,
          isRemote: false,
        })
      );
      if (isClientConnected()) {
        sendClipboardTextToLaptop(next, { addToHistory: false });
      }
    },
    [dispatch]
  );

  // Explicitly save text into shared history and copy/send it to laptop
  const sendClipboardText = useCallback(
    (text) => {
      const clean = String(text || '').trim();
      if (!clean) {
        showToast('Type or paste text first', 'info');
        return false;
      }
      const clipId = generateId('clip');
      lastClipRef.current = clean;
      dispatch(
        setClipboardText({
          text: clean,
          source: CLIPBOARD_SOURCE.PHONE,
          addToHistory: true,
          id: clipId,
          isRemote: false,
        })
      );
      copyTextToPhoneClipboard(clean);
      const sent = sendClipboardTextToLaptop(clean, { addToHistory: true, id: clipId });
      showToast(
        sent ? 'Saved & sent to laptop' : 'Saved locally (connect laptop to sync)',
        sent ? 'success' : 'info'
      );
      return true;
    },
    [dispatch, showToast]
  );

  // Clear shared text on both phone and laptop
  const clearSharedClipboardText = useCallback(() => {
    lastClipRef.current = '';
    dispatch(
      setClipboardText({
        text: '',
        source: null,
        addToHistory: false,
        isRemote: false,
      })
    );
    if (isClientConnected()) {
      sendClipboardClearToLaptop();
    }
  }, [dispatch]);

  // Remove shared clipboard screenshot on both phone and laptop
  const removeSharedClipboardImage = useCallback(() => {
    dispatch(setClipboardImage({ imageUri: null, source: null }));
    if (isClientConnected()) {
      sendClipboardImageClearToLaptop();
    }
    showToast('Clipboard image removed', 'info');
  }, [dispatch, showToast]);

  // Delete one clip item from Recent Clips on both phone and laptop
  const removeClipItem = useCallback(
    (id) => {
      if (!id) return;
      dispatch(removeClipboardHistoryItem(id));
      if (isClientConnected()) {
        sendClipRemoveToLaptop(id);
      }
    },
    [dispatch]
  );

  // Clear all saved text clips on both phone and laptop
  const clearAllClips = useCallback(() => {
    dispatch(clearClipboardHistory());
    if (isClientConnected()) {
      sendClipHistoryClearToLaptop();
    }
    showToast('Clip history cleared', 'info');
  }, [dispatch, showToast]);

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
    isPickingFile,
    isPickingImage,
    startServer,
    stopServer,
    endClientSession,
    refreshIp,
    pickAndSendFile,
    pickAndSendClipboardImage,
    syncLiveClipboardText,
    sendClipboardText,
    clearSharedClipboardText,
    removeSharedClipboardImage,
    removeClipItem,
    clearAllClips,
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
