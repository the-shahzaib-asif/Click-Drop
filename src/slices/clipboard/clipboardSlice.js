import { createSlice } from '@reduxjs/toolkit';

const MAX_CLIPBOARD_HISTORY = 20;

const initialState = {
  text: '',
  imageUri: null,
  lastSource: null,
  updatedAt: null,
  // Incremented only on remote/external text changes so live typing never jumps the cursor
  remoteTextSeq: 0,
  history: [],
};

const clipboardSlice = createSlice({
  name: 'clipboard',
  initialState,
  reducers: {
    setClipboardText(state, action) {
      const {
        text = '',
        source = null,
        addToHistory = true,
        id = null,
        isRemote = false,
      } = action.payload || {};
      const now = Date.now();
      state.text = text;
      state.lastSource = text.trim() ? source : null;
      state.updatedAt = now;

      if (isRemote) {
        state.remoteTextSeq += 1;
      }

      if (addToHistory && text.trim()) {
        const latest = state.history[0];
        if (!latest || latest.text !== text) {
          const entryId = id || `clip-${now}-${Math.floor(Math.random() * 100000)}`;
          state.history.unshift({
            id: entryId,
            text,
            source,
            timestamp: now,
          });
          if (state.history.length > MAX_CLIPBOARD_HISTORY) {
            state.history.pop();
          }
        }
      }
    },
    removeClipboardHistoryItem(state, action) {
      const targetId = action.payload;
      if (!targetId) return;
      state.history = state.history.filter((entry) => entry.id !== targetId);
    },
    clearClipboardHistory(state) {
      state.history = [];
    },
    setClipboardImage(state, action) {
      const { imageUri = null, source = null } = action.payload || {};
      state.imageUri = imageUri;
      if (imageUri) {
        state.lastSource = source;
      }
      state.updatedAt = Date.now();
    },
    clearClipboard() {
      return initialState;
    },
  },
});

export const {
  setClipboardText,
  removeClipboardHistoryItem,
  clearClipboardHistory,
  setClipboardImage,
  clearClipboard,
} = clipboardSlice.actions;

export default clipboardSlice.reducer;
