/**
 * @file location_slice.js
 * @description Redux slice for location tracking and sharing.
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as locationApi from "../services/api/endpoints/location";

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchFriendLocations = createAsyncThunk(
  "location/fetchFriendLocations",
  async (_, { rejectWithValue }) => {
    try {
      return await locationApi.getFriendLocations();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const pushLocationUpdate = createAsyncThunk(
  "location/pushUpdate",
  async ({ latitude, longitude }, { rejectWithValue }) => {
    try {
      return await locationApi.updateLocation(latitude, longitude);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const toggleLocationSharing = createAsyncThunk(
  "location/toggleSharing",
  async (isSharing, { rejectWithValue }) => {
    try {
      return await locationApi.toggleSharing(isSharing);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchPrivacySettings = createAsyncThunk(
  "location/fetchPrivacySettings",
  async (_, { rejectWithValue }) => {
    try {
      return await locationApi.getPrivacySettings();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const savePrivacySettings = createAsyncThunk(
  "location/savePrivacySettings",
  async (settings, { rejectWithValue }) => {
    try {
      return await locationApi.updatePrivacySettings(settings);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const locationSlice = createSlice({
  name: "location",
  initialState: {
    currentPosition: null, // { latitude, longitude }
    isSharing: true,
    friendLocations: [],
    privacySettings: {
      sharingMode: "all_friends",
      specificFriends: [],
      notifyNewRequests: true,
      notifyProximity: true,
    },
    lastUpdated: null,
    loading: false,
    error: null,
  },
  reducers: {
    /**
     * Set current device position (from expo-location).
     */
    setCurrentPosition: (state, action) => {
      state.currentPosition = action.payload;
      state.lastUpdated = new Date().toISOString();
    },

    /**
     * Update a single friend's location from WebSocket.
     */
    updateFriendLocationInMap: (state, action) => {
      const { userId, latitude, longitude, timestamp } = action.payload;
      const idx = state.friendLocations.findIndex((f) => String(f.userId) === String(userId));
      if (idx !== -1) {
        const prevTs = state.friendLocations[idx]?.timestamp
          ? Date.parse(state.friendLocations[idx].timestamp)
          : 0;
        const nextTs = timestamp ? Date.parse(timestamp) : Date.now();
        if (Number.isFinite(prevTs) && Number.isFinite(nextTs) && nextTs < prevTs) {
          return; // ignore out-of-order / older updates
        }
        state.friendLocations[idx] = {
          ...state.friendLocations[idx],
          latitude,
          longitude,
          timestamp,
        };
      } else {
        state.friendLocations.push({
          userId,
          latitude,
          longitude,
          timestamp,
          isMoving: true, // assumption on live update
        });
      }
    },

    /**
     * Replace/update friendLocations from a socket bulk payload.
     * Payload: array of { userId, latitude, longitude, timestamp, isMoving?, isSharing? }
     */
    setFriendLocationsFromSocket: (state, action) => {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const byId = new Map();

      // seed existing
      state.friendLocations.forEach((l) => {
        if (l?.userId != null) byId.set(String(l.userId), l);
      });

      // upsert incoming
      incoming.forEach((l) => {
        if (!l || l.userId == null) return;
        const key = String(l.userId);
        const prev = byId.get(key) || { userId: l.userId };
        const prevTs = prev?.timestamp ? Date.parse(prev.timestamp) : 0;
        const nextTs = l?.timestamp ? Date.parse(l.timestamp) : Date.now();
        if (Number.isFinite(prevTs) && Number.isFinite(nextTs) && nextTs < prevTs) {
          return; // keep newer one
        }
        byId.set(key, {
          ...prev,
          ...l,
          userId: l.userId, // keep original type coming from backend
        });
      });

      state.friendLocations = Array.from(byId.values());
    },

    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchFriendLocations
    builder
      .addCase(fetchFriendLocations.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFriendLocations.fulfilled, (state, action) => {
        state.loading = false;
        state.friendLocations = action.payload;
      })
      .addCase(fetchFriendLocations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // toggleSharing
    builder.addCase(toggleLocationSharing.fulfilled, (state, action) => {
      state.isSharing = action.payload.isSharing;
    });

    // fetchPrivacySettings
    builder.addCase(fetchPrivacySettings.fulfilled, (state, action) => {
      state.privacySettings = action.payload;
      // Sync isSharing from backend settings
      if (action.payload?.isSharing !== undefined) {
        state.isSharing = action.payload.isSharing;
      }
    });

    // savePrivacySettings
    builder.addCase(savePrivacySettings.fulfilled, (state, action) => {
      state.privacySettings = action.payload;
    });
  },
});

export const {
  setCurrentPosition,
  updateFriendLocationInMap,
  setFriendLocationsFromSocket,
  clearError,
} =
  locationSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectCurrentPosition = (state) => state.location.currentPosition;
export const selectIsSharing = (state) => state.location.isSharing;
export const selectFriendLocations = (state) => state.location.friendLocations;
export const selectPrivacySettings = (state) => state.location.privacySettings;

export default locationSlice.reducer;
