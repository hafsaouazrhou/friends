/**
 * @file useWebSocket.js
 * @description Hook for managing the real socket.io WebSocket connection.
 * Auto-connects after login, dispatches Redux actions from server events, handles cleanup.
 */

import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import socketService from '../services/websocket/socketService';
import { setConnectionStatus } from '../redux/websocket_slice';
import {
  updateFriendLocation,
  updateFriendOnlineStatus,
  addIncomingRequest,
} from '../redux/friends_slice';
import { updateFriendLocationInMap } from '../redux/location_slice';

const useWebSocket = () => {
  const dispatch = useDispatch();
  const { isConnected, connectionStatus } = useSelector((s) => s.websocket);
  const isLoggedIn = useSelector((s) => s.auth.isLoggedIn);

  useEffect(() => {
    if (!isLoggedIn) return;

    // ── Register event listeners ──────────────────────────────────────────

    const unsubStatus = socketService.on('status:change', ({ status }) => {
      dispatch(setConnectionStatus(status));
    });

    // Friend moved → update both friends slice + location slice map
    const unsubMoved = socketService.on('friend:moved', (data) => {
      dispatch(updateFriendLocation(data));
      dispatch(updateFriendLocationInMap(data));
    });

    // Friend came online
    const unsubOnline = socketService.on('friend:online', (data) => {
      dispatch(
        updateFriendOnlineStatus({ userId: data.userId, isOnline: true, lastSeen: data.lastSeen })
      );
    });

    // Friend went offline
    const unsubOffline = socketService.on('friend:offline', (data) => {
      dispatch(
        updateFriendOnlineStatus({ userId: data.userId, isOnline: false, lastSeen: data.lastSeen })
      );
    });

    // Incoming friend request
    const unsubRequest = socketService.on('request:received', (data) => {
      dispatch(addIncomingRequest(data));
    });

    // Connect if not already connected
    if (!socketService.isConnected) {
      socketService.connect();
    }

    return () => {
      unsubStatus();
      unsubMoved();
      unsubOnline();
      unsubOffline();
      unsubRequest();
    };
  }, [dispatch, isLoggedIn]);

  /** Subscribe to location updates for a specific friend (server-side) */
  const subscribeToFriend = useCallback((friendId) => {
    socketService.subscribeToLocationUpdates(friendId);
  }, []);

  /** Emit the current user's location to the server */
  const emitLocation = useCallback((lat, lng, accuracy) => {
    socketService.shareLocationUpdate(lat, lng, accuracy);
  }, []);

  /** Request friends' latest locations from the server */
  const requestFriendsLocations = useCallback(() => {
    socketService.requestFriendsLocations();
  }, []);

  /** Start sharing */
  const startSharing = useCallback((options) => {
    socketService.startSharing(options);
  }, []);

  /** Stop sharing */
  const stopSharing = useCallback(() => {
    socketService.stopSharing();
  }, []);

  const disconnect = useCallback(() => {
    socketService.disconnect();
  }, []);

  return {
    isConnected,
    connectionStatus,
    subscribeToFriend,
    emitLocation,
    requestFriendsLocations,
    startSharing,
    stopSharing,
    disconnect,
  };
};

export default useWebSocket;
