/**
 * @file socketService.js
 * @description Real-time WebSocket client using socket.io-client.
 * Connects to the NestJS LocationGateway (/location namespace).
 * Replaces the previous mock EventEmitter simulation.
 *
 * Backend WebSocket events:
 *   Emitted by client:
 *     updateLocation      → { latitude, longitude, accuracy?, speed?, heading? }
 *     getFriendsLocations → (no payload) → server emits 'friendsLocations'
 *     startSharing        → { sharingMode?, shareUntil? }
 *     stopSharing         → (no payload)
 *
 *   Received from server:
 *     connected              → { message, userId }
 *     friendLocationUpdate   → { userId, latitude, longitude, accuracy, timestamp, isMoving }
 *     friendStatusChanged    → { userId, name, isOnline, timestamp }
 *     friendSharingChanged   → { userId, isSharing, timestamp }
 *     friendsLocations       → [LocationEntry]
 *     error                  → { message }
 */

import { io } from 'socket.io-client';
import tokenStore from '../api/tokenStore';
import { API_BASE_URL } from '../api/apiClient';

// Derive the base server URL (strip /api prefix)
const SERVER_URL = API_BASE_URL.replace(/\/api$/, '');

// ─── Simple EventEmitter ──────────────────────────────────────────────────────
// Maintained so the rest of the app doesn't need to change its listener API.

class EventEmitter {
  constructor() {
    this._listeners = {};
  }

  on(event, callback) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(callback);
    return () => this.off(event, callback); // returns unsubscribe fn
  }

  off(event, callback) {
    if (!this._listeners[event]) return;
    this._listeners[event] = this._listeners[event].filter((cb) => cb !== callback);
  }

  emit(event, data) {
    if (!this._listeners[event]) return;
    this._listeners[event].forEach((cb) => {
      try {
        cb(data);
      } catch (e) {
        console.error(`[Socket] Listener error for "${event}":`, e);
      }
    });
  }

  removeAllListeners(event) {
    if (event) delete this._listeners[event];
    else this._listeners = {};
  }
}

// ─── Socket Service ───────────────────────────────────────────────────────────

class SocketService extends EventEmitter {
  constructor() {
    super();
    this.socket = null;
    this.isConnected = false;
    this.connectionStatus = 'disconnected';
    this._reconnectAttempts = 0;
    this._maxReconnectAttempts = 5;
  }

  /**
   * Connect to the backend WebSocket (location namespace).
   * Must be called after the user has logged in so the token is available.
   */
  connect() {
    if (this.isConnected || this.socket?.connected) return;

    const token = tokenStore.getAccessToken();
    if (!token) {
      console.warn('[Socket] Cannot connect: no auth token available');
      return;
    }

    this.connectionStatus = 'connecting';
    this.emit('status:change', { status: 'connecting' });

    this.socket = io(`${SERVER_URL}/location`, {
      // Start with polling (HTTP long-poll) — more reliable on mobile networks and Expo Go.
      // Socket.io will automatically upgrade to WebSocket once the handshake succeeds.
      transports: ['polling', 'websocket'],
      auth: { token },
      reconnection: true,
      reconnectionAttempts: this._maxReconnectAttempts,
      reconnectionDelay: 2000,
      reconnectionDelayMax: 30000,
      timeout: 20000,
    });

    // On reconnect, refresh the auth token (it may have been refreshed)
    this.socket.on('reconnect_attempt', () => {
      const freshToken = tokenStore.getAccessToken();
      if (this.socket && freshToken) {
        this.socket.auth = { token: freshToken };
      }
    });

    // ── Server events ──────────────────────────────────────────────────────

    this.socket.on('connect', () => {
      this.isConnected = true;
      this.connectionStatus = 'connected';
      this._reconnectAttempts = 0;
      this.emit('status:change', { status: 'connected' });
      console.log('[Socket] Connected to backend');
    });

    this.socket.on('disconnect', (reason) => {
      this.isConnected = false;
      this.connectionStatus = 'disconnected';
      this.emit('status:change', { status: 'disconnected' });
      console.log('[Socket] Disconnected:', reason);
    });

    this.socket.on('connect_error', (err) => {
      console.error('[Socket] Connection error:', err.message);
      this.connectionStatus = 'disconnected';
      this.emit('status:change', { status: 'disconnected' });
    });

    // A friend updated their location
    this.socket.on('friendLocationUpdate', (data) => {
      // Normalize to the shape the Redux slice expects: { userId, latitude, longitude, lastUpdated }
      this.emit('friend:moved', {
        userId: data.userId,
        latitude: data.latitude,
        longitude: data.longitude,
        lastUpdated: data.timestamp ? new Date(data.timestamp).toISOString() : new Date().toISOString(),
      });
    });

    // A friend came online or went offline
    this.socket.on('friendStatusChanged', (data) => {
      const event = data.isOnline ? 'friend:online' : 'friend:offline';
      this.emit(event, {
        userId: data.userId,
        isOnline: data.isOnline,
        lastSeen: data.timestamp ? new Date(data.timestamp).toISOString() : new Date().toISOString(),
      });
    });

    // A friend changed their sharing visibility
    this.socket.on('friendSharingChanged', (data) => {
      this.emit('friend:sharingChanged', data);
    });

    // Response to getFriendsLocations request
    this.socket.on('friendsLocations', (locations) => {
      this.emit('friends:locations', locations);
    });

    // Incoming friend request (if gateway emits it — optional)
    this.socket.on('friendRequest', (data) => {
      this.emit('request:received', {
        requestId: data.id || data.requestId,
        sender: data.sender || data.user,
        sentAt: data.createdAt || new Date().toISOString(),
      });
    });

    this.socket.on('error', (err) => {
      console.error('[Socket] Server error:', err);
    });
  }

  /**
   * Disconnect and clean up.
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnected = false;
    this.connectionStatus = 'disconnected';
    this.emit('status:change', { status: 'disconnected' });
    console.log('[Socket] Disconnected');
  }

  /**
   * Subscribe to real-time updates for a specific friend (server-side join).
   * @param {string} friendId
   */
  subscribeToLocationUpdates(friendId) {
    if (!this.isConnected) return;
    console.log(`[Socket] Subscribed to updates for ${friendId}`);
    // Backend automatically broadcasts to friends; no explicit subscribe needed.
  }

  /**
   * Emit a location update to the server.
   * @param {number} lat
   * @param {number} lng
   * @param {number} [accuracy]
   */
  shareLocationUpdate(lat, lng, accuracy) {
    if (!this.isConnected || !this.socket) return;
    this.socket.emit('updateLocation', { latitude: lat, longitude: lng, accuracy });
  }

  /**
   * Ask the server to send back all friends' latest locations.
   */
  requestFriendsLocations() {
    if (!this.isConnected || !this.socket) return;
    this.socket.emit('getFriendsLocations');
  }

  /**
   * Start sharing location.
   * @param {object} [options] - { sharingMode?, shareUntil? }
   */
  startSharing(options = {}) {
    if (!this.isConnected || !this.socket) return;
    this.socket.emit('startSharing', options);
  }

  /**
   * Stop sharing location.
   */
  stopSharing() {
    if (!this.isConnected || !this.socket) return;
    this.socket.emit('stopSharing');
  }
}

// ─── Singleton ────────────────────────────────────────────────────────────────

const socketService = new SocketService();
export default socketService;
