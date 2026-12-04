import { createSlice } from '@reduxjs/toolkit';
import { CONNECTION_STATUS, SERVER_CONFIG } from '../../config/constants';

const initialState = {
  status: CONNECTION_STATUS.IDLE,
  ipAddress: '',
  port: SERVER_CONFIG.PORT,
  pin: '',
  sessionToken: null,
  connectedDevice: null,
  lastActivityAt: null,
  error: null,
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    startWaiting(state, action) {
      const { ipAddress = '', port = SERVER_CONFIG.PORT, pin = '' } = action.payload || {};
      state.status = CONNECTION_STATUS.WAITING;
      state.ipAddress = ipAddress;
      state.port = port;
      state.pin = pin;
      state.sessionToken = null;
      state.connectedDevice = null;
      state.lastActivityAt = null;
      state.error = null;
    },
    setConnected(state, action) {
      const { sessionToken = null, deviceName = 'Laptop Browser' } = action.payload || {};
      const now = Date.now();
      state.status = CONNECTION_STATUS.CONNECTED;
      state.sessionToken = sessionToken;
      state.connectedDevice = { name: deviceName, connectedAt: now };
      state.lastActivityAt = now;
      state.error = null;
    },
    setDisconnected(state, action) {
      const { keepWaiting = false } = action.payload || {};
      state.status = keepWaiting ? CONNECTION_STATUS.WAITING : CONNECTION_STATUS.DISCONNECTED;
      state.sessionToken = null;
      state.connectedDevice = null;
    },
    touchActivity(state) {
      state.lastActivityAt = Date.now();
    },
    setSessionError(state, action) {
      state.status = CONNECTION_STATUS.ERROR;
      state.error = action.payload || 'Unable to start local session';
    },
    resetSession() {
      return initialState;
    },
  },
});

export const {
  startWaiting,
  setConnected,
  setDisconnected,
  touchActivity,
  setSessionError,
  resetSession,
} = sessionSlice.actions;

export default sessionSlice.reducer;
