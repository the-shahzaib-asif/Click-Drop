import { createSlice } from '@reduxjs/toolkit';
import { TRANSFER_DIRECTION, TRANSFER_STATUS } from '../../config/constants';

const initialState = {
  items: [],
};

const transferSlice = createSlice({
  name: 'transfer',
  initialState,
  reducers: {
    addTransferItem(state, action) {
      const payload = action.payload;
      if (!payload || !payload.id) return;
      if (state.items.some((entry) => entry.id === payload.id)) return;

      state.items.unshift({
        id: payload.id,
        name: payload.name || 'Untitled',
        size: Number(payload.size) || 0,
        mimeType: payload.mimeType || 'application/octet-stream',
        direction: payload.direction || TRANSFER_DIRECTION.SENT,
        status: payload.status || TRANSFER_STATUS.QUEUED,
        progress: 0,
        speedMbps: 0,
        localUri: payload.localUri || null,
        error: null,
        createdAt: payload.createdAt || Date.now(),
      });
    },
    updateTransferProgress(state, action) {
      const { id, progress = 0, speedMbps = 0 } = action.payload || {};
      const item = state.items.find((entry) => entry.id === id);
      if (!item) return;

      item.progress = Math.max(0, Math.min(100, Math.round(progress)));
      item.speedMbps = Math.max(0, Number(speedMbps) || 0);
      item.status = TRANSFER_STATUS.IN_PROGRESS;
    },
    completeTransfer(state, action) {
      const { id, localUri } = action.payload || {};
      const item = state.items.find((entry) => entry.id === id);
      if (!item) return;

      item.status = TRANSFER_STATUS.COMPLETED;
      item.progress = 100;
      item.speedMbps = 0;
      item.error = null;
      if (localUri) item.localUri = localUri;
    },
    failTransfer(state, action) {
      const { id, error = 'Transfer failed' } = action.payload || {};
      const item = state.items.find((entry) => entry.id === id);
      if (!item) return;

      item.status = TRANSFER_STATUS.FAILED;
      item.speedMbps = 0;
      item.error = error;
    },
    clearTransfers() {
      return initialState;
    },
  },
});

export const {
  addTransferItem,
  updateTransferProgress,
  completeTransfer,
  failTransfer,
  clearTransfers,
} = transferSlice.actions;

export default transferSlice.reducer;
