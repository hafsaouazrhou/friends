/**
 * @file location.js
 * @description Location API endpoints — wired to the real NestJS backend.
 * Replaces the previous mock implementation.
 *
 * Backend routes (prefix: /api, all require Bearer token):
 *   POST /location          → update my location { latitude, longitude, accuracy?, speed?, heading? }
 *   GET  /location/friends  → friends' locations
 *   PUT  /location/settings → update sharing settings { isSharing, sharingMode?, selectedFriends?, shareUntil? }
 *   GET  /location/history  → my location history (optional ?hours param)
 *
 * Note: Real-time location updates are handled via WebSocket (socketService.js).
 */

import { get, post, put } from '../apiClient';

/**
 * Update the current user's location.
 * @param {number} latitude
 * @param {number} longitude
 * @param {number} [accuracy]
 * @param {number} [speed]
 * @param {number} [heading]
 */
export const updateLocation = async (latitude, longitude, accuracy, speed, heading) => {
  return post('/location', { latitude, longitude, accuracy, speed, heading });
};

/**
 * Get locations of all accepted friends who have sharing enabled.
 * @returns {Promise<Array>}
 */
export const getFriendLocations = async () => {
  return get('/location/friends');
};

/**
 * Toggle location sharing on/off.
 * @param {boolean} isSharing
 */
export const toggleSharing = async (isSharing) => {
  return put('/location/settings', { isSharing });
};

/**
 * Update full location sharing settings.
 * @param {object} settings - { isSharing, sharingMode?, selectedFriends?, shareUntil? }
 */
export const updateSharingSettings = async (settings) => {
  return put('/location/settings', settings);
};

/**
 * Get the current user's location history.
 * @param {number} [hours=24]
 */
export const getLocationHistory = async (hours = 24) => {
  return get(`/location/history?hours=${hours}`);
};

// ─── Aliases kept for Redux slice compatibility ────────────────────────────────

/**
 * Get the current user's location sharing settings.
 * Calls GET /location/settings on the backend.
 */
export const getPrivacySettings = async () => {
  const settings = await get('/location/settings');

  // Map backend sharingMode enum → frontend string
  const modeMap = {
    friends_only: 'all_friends',
    selected_friends: 'specific',
    nobody: 'ghost',
    public: 'all_friends',
  };

  return {
    isSharing: settings.isSharing ?? true,
    sharingMode: modeMap[settings.sharingMode] ?? 'all_friends',
    specificFriends: settings.selectedFriends ?? [],
    notifyNewRequests: settings.notifyNewRequests ?? true,
    notifyProximity: settings.notifyProximity ?? true,
  };
};

/**
 * Alias: update privacy settings.
 */
export const updatePrivacySettings = async (settings) => {
  return updateSharingSettings(settings);
};
