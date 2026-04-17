/**
 * @file friends_slice.js
 * @description Redux slice for friend relationships.
 * Manages friends list, pending requests, search results, and real-time location updates.
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as friendsApi from "../services/api/endpoints/friends";

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchFriends = createAsyncThunk(
  "friends/fetchFriends",
  async (_, { rejectWithValue }) => {
    try {
      return await friendsApi.getFriends();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchPendingRequests = createAsyncThunk(
  "friends/fetchPendingRequests",
  async (_, { rejectWithValue }) => {
    try {
      return await friendsApi.getPendingRequests();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const sendFriendRequest = createAsyncThunk(
  "friends/sendRequest",
  async ({ userId, email }, { rejectWithValue }) => {
    try {
      // Backend expects email; we receive both userId (for local tracking) and email
      const result = await friendsApi.sendRequest(email);
      return { ...result, trackedUserId: userId };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const acceptFriendRequest = createAsyncThunk(
  "friends/acceptRequest",
  async (requestId, { dispatch, rejectWithValue }) => {
    try {
      const result = await friendsApi.acceptRequest(requestId);
      // Refresh both lists after accepting
      dispatch(fetchFriends());
      dispatch(fetchPendingRequests());
      return result;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const rejectFriendRequest = createAsyncThunk(
  "friends/rejectRequest",
  async (requestId, { dispatch, rejectWithValue }) => {
    try {
      await friendsApi.rejectRequest(requestId);
      dispatch(fetchPendingRequests());
      return requestId;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const removeFriend = createAsyncThunk(
  "friends/removeFriend",
  async (friendId, { dispatch, rejectWithValue }) => {
    try {
      await friendsApi.removeFriend(friendId);
      dispatch(fetchFriends());
      return friendId;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const searchUsers = createAsyncThunk(
  "friends/searchUsers",
  async (query, { rejectWithValue }) => {
    try {
      return await friendsApi.searchUsers(query);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const friendsSlice = createSlice({
  name: "friends",
  initialState: {
    friends: [],
    requests: [],
    searchResults: [],
    sentRequestIds: [], // IDs of users we've sent requests to
    loading: false,
    requestsLoading: false,
    searchLoading: false,
    error: null,
  },
  reducers: {
    /**
     * Update a single friend's location from WebSocket event.
     * @param {object} action.payload - { userId, latitude, longitude, timestamp }
     */
    updateFriendLocation: (state, action) => {
      const { userId, latitude, longitude, timestamp } = action.payload;
      const friend = state.friends.find((f) => String(f.id) === String(userId));
      if (friend) {
        const prevTs = friend.location?.timestamp ? Date.parse(friend.location.timestamp) : 0;
        const nextTs = timestamp ? Date.parse(timestamp) : Date.now();
        if (Number.isFinite(prevTs) && Number.isFinite(nextTs) && nextTs < prevTs) {
          return; // ignore older updates
        }
        friend.location = {
          ...(friend.location || {}),
          latitude,
          longitude,
          timestamp,
          isSharing: true,
        };
      }
    },

    /**
     * Update a friend's online status from WebSocket event.
     */
    updateFriendOnlineStatus: (state, action) => {
      const { userId, isOnline, lastSeen } = action.payload;
      const friend = state.friends.find((f) => String(f.id) === String(userId));
      if (friend) {
        friend.isOnline = isOnline;
        if (lastSeen) friend.lastActive = lastSeen;
      }
    },

    /**
     * Add an incoming friend request from WebSocket.
     */
    addIncomingRequest: (state, action) => {
      const { requestId, sender, sentAt } = action.payload;
      const exists = state.requests.find((r) => r.requestId === requestId);
      if (!exists) {
        state.requests.unshift({ requestId, sender, sentAt });
      }
    },

    clearError: (state) => {
      state.error = null;
    },

    clearSearch: (state) => {
      state.searchResults = [];
    },
  },
  extraReducers: (builder) => {
    // fetchFriends
    builder
      .addCase(fetchFriends.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFriends.fulfilled, (state, action) => {
        state.loading = false;
        state.friends = action.payload;
      })
      .addCase(fetchFriends.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // fetchPendingRequests
    builder
      .addCase(fetchPendingRequests.pending, (state) => {
        state.requestsLoading = true;
      })
      .addCase(fetchPendingRequests.fulfilled, (state, action) => {
        state.requestsLoading = false;
        state.requests = action.payload;
      })
      .addCase(fetchPendingRequests.rejected, (state, action) => {
        state.requestsLoading = false;
        state.error = action.payload;
      });

    // sendFriendRequest
    builder.addCase(sendFriendRequest.fulfilled, (state, action) => {
      if (action.payload?.trackedUserId) {
        state.sentRequestIds.push(action.payload.trackedUserId);
      }
    });

    // searchUsers
    builder
      .addCase(searchUsers.pending, (state) => {
        state.searchLoading = true;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchUsers.rejected, (state, action) => {
        state.searchLoading = false;
        state.error = action.payload;
      });

    // rejectFriendRequest
    builder.addCase(rejectFriendRequest.fulfilled, (state, action) => {
      state.requests = state.requests.filter(
        (r) => r.requestId !== action.payload
      );
    });
  },
});

export const {
  updateFriendLocation,
  updateFriendOnlineStatus,
  addIncomingRequest,
  clearError,
  clearSearch,
} = friendsSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectFriends = (state) => state.friends.friends;
export const selectOnlineFriends = (state) =>
  state.friends.friends.filter((f) => f.isOnline);
export const selectPendingRequests = (state) => state.friends.requests;
export const selectSearchResults = (state) => state.friends.searchResults;
export const selectFriendsLoading = (state) => state.friends.loading;
export const selectPendingCount = (state) => state.friends.requests.length;
export const selectSentRequestIds = (state) => state.friends.sentRequestIds;

export default friendsSlice.reducer;
