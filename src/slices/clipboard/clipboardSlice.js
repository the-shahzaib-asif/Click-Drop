import { createSlice } from '@reduxjs/toolkit';

const MAX_CLIPBOARD_HISTORY = 20;

const initialState = {
  text: '',
  imageUri: null,
  lastSource: null,
  updatedAt: null,
  history: [],
};

const clipboardSlice = createSlice({
  name: 'clipboard',
  initialState,
  reducers: {
    setClipboardText(state, action) {
      const { text = '', source = null } = action.payload || {};
      const now = Date.now();
      state.text = text;
      state.lastSource = source;
      state.updatedAt = now;

      if (text.trim()) {
        const latest = state.history[0];
        if (!latest || latest.text !== text) {
          state.history.unshift({
            id: `${now}-${state.history.length}`,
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
    setClipboardImage(state, action) {
      const { imageUri = null, source = null } = action.payload || {};
      state.imageUri = imageUri;
      state.lastSource = source;
      state.updatedAt = Date.now();
    },
    clearClipboard() {
      return initialState;
    },
  },
});

export const {
  setClipboardText,
  setClipboardImage,
  clearClipboard,
} = clipboardSlice.actions;

export default clipboardSlice.reducer;
