import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./auth_slice";
import friendsReducer from "./friends_slice";
import locationReducer from "./location_slice";
import websocketReducer from "./websocket_slice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    friends: friendsReducer,
    location: locationReducer,
    websocket: websocketReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["location/setCurrentPosition"],
      },
    }),
});

export default store;