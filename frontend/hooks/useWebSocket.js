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
import {
  updateFriendLocationInMap,
  setFriendLocationsFromSocket,
  selectPrivacySettings,
  selectCurrentPosition,
  selectIsSharing,
} from '../redux/location_slice';
import notificationService from '../services/notifications/notificationService';
import { distanceKm } from '../utils/dateUtils';

const useWebSocket = () => {
  const dispatch = useDispatch();
  const { isConnected, connectionStatus } = useSelector((s) => s.websocket);
  const isLoggedIn = useSelector((s) => s.auth.isLoggedIn);
  const privacySettings = useSelector(selectPrivacySettings);
  const currentPosition = useSelector(selectCurrentPosition);
  const isSharing = useSelector(selectIsSharing);

  useEffect(() => {
    if (!isLoggedIn) return;

    // ── Register event listeners ──────────────────────────────────────────

    const unsubStatus = socketService.on('status:change', ({ status }) => {
      dispatch(setConnectionStatus(status));
      if (status === 'connected') {
        // Hydrate all latest friend locations once connected
        socketService.requestFriendsLocations();
      }
    });

    // Friend moved → update both friends slice + location slice map
    const unsubMoved = socketService.on('friend:moved', (data) => {
      dispatch(updateFriendLocation(data));
      dispatch(updateFriendLocationInMap(data));

      // Proximity notification (<= 1km) if enabled
      if (
        privacySettings?.notifyProximity &&
        currentPosition?.latitude != null &&
        currentPosition?.longitude != null &&
        data?.latitude != null &&
        data?.longitude != null
      ) {
        const km = distanceKm(
          parseFloat(currentPosition.latitude),
          parseFloat(currentPosition.longitude),
          parseFloat(data.latitude),
          parseFloat(data.longitude)
        );
        if (!Number.isNaN(km) && km <= 1) {
          notificationService.notifyOnce(
            `proximity:${data.userId}`,
            'Friend nearby',
            `A friend is within ${Math.round(km * 1000)}m of you.`,
            3 * 60_000
          );
        }
      }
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
      if (privacySettings?.notifyNewRequests) {
        const senderName = data?.sender?.name || data?.sender?.email || 'Someone';
        notificationService.notifyOnce(
          `friendRequest:${data.requestId}`,
          'New friend request',
          `${senderName} sent you a friend request.`,
          10 * 60_000
        );
      }
    });

    // Bulk latest friend locations
    const unsubBulk = socketService.on('friends:locations', (locations) => {
      dispatch(setFriendLocationsFromSocket(locations));
    });

    // Connect if not already connected
    if (!socketService.isConnected) {
      socketService.connect();
    }

    // Keep gateway sharing state in sync too (REST updates user settings; gateway may also gate events)
    if (socketService.isConnected) {
      if (isSharing) socketService.startSharing();
      else socketService.stopSharing();
    }

    return () => {
      unsubStatus();
      unsubMoved();
      unsubOnline();
      unsubOffline();
      unsubRequest();
      unsubBulk();
    };
  }, [dispatch, isLoggedIn, privacySettings, currentPosition, isSharing]);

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
