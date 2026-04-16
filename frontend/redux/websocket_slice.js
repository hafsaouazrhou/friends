/**
 * @file websocket_slice.js
 * @description Redux slice for WebSocket connection state.
 */

import { createSlice } from "@reduxjs/toolkit";

const websocketSlice = createSlice({
  name: "websocket",
  initialState: {
    isConnected: false,
    connectionStatus: "disconnected", // 'connecting' | 'connected' | 'disconnected'
  },
  reducers: {
    setConnectionStatus: (state, action) => {
      const status = action.payload;
      state.connectionStatus = status;
      state.isConnected = status === "connected";
    },
  },
});

export const { setConnectionStatus } = websocketSlice.actions;

export const selectIsConnected = (state) => state.websocket.isConnected;
export const selectConnectionStatus = (state) =>
  state.websocket.connectionStatus;

export default websocketSlice.reducer;
