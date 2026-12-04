import { combineReducers } from '@reduxjs/toolkit';
import sessionReducer from '../slices/session/sessionSlice';
import transferReducer from '../slices/transfer/transferSlice';
import clipboardReducer from '../slices/clipboard/clipboardSlice';

const rootReducer = combineReducers({
  session: sessionReducer,
  transfer: transferReducer,
  clipboard: clipboardReducer,
});

export default rootReducer;
