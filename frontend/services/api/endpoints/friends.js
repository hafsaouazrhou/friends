/**
 * @file friends.js
 * @description Friends API endpoints — wired to the real NestJS backend.
 * Replaces the previous mock implementation.
 *
 * Backend routes (prefix: /api, all require Bearer token):
 *   GET    /friends                     → list of accepted friends
 *   GET    /friends/online              → online friends
 *   GET    /friends/requests/pending    → incoming pending requests
 *   GET    /friends/requests/sent       → sent pending requests
 *   POST   /friends/request             → { email } send friend request
 *   POST   /friends/requests/:id/accept → accept a request
 *   POST   /friends/requests/:id/reject → reject a request
 *   DELETE /friends/:friendId           → remove a friend
 *
 * Backend response shapes:
 *
 * getFriends → [{ id, name, email, avatar, isOnline, lastActive, friendshipId }]
 *
 * getPendingRequests → [{ id, user: { id, name, email, avatar }, createdAt }]
 *   → mapped to { requestId, sender, sentAt } for slice compatibility
 *
 * getSentRequests → [{ id, friend: { id, name, email }, createdAt }]
 *   → mapped to { requestId, receiverId, sentAt }
 *
 * searchUsers → via /users/search?q=  (see users.js)
 */

import { get, post, del } from '../apiClient';

/**
 * Get accepted friends list for the current user.
 * Normalizes the response to include a `location` field (null by default)
 * so it matches what the Redux slice expects.
 */
export const getFriends = async () => {
  const friends = await get('/friends');
  // Normalize: add location placeholder; real location comes via WebSocket or /location/friends
  return friends.map((f) => ({
    ...f,
    location: f.location || null,
  }));
};

/**
 * Get pending friend requests received by the current user.
 * @returns {Promise<Array<{ requestId, sender, sentAt }>>}
 */
export const getPendingRequests = async () => {
  const requests = await get('/friends/requests/pending');
  return requests.map((r) => ({
    requestId: r.id,
    sender: r.user,
    sentAt: r.createdAt,
  }));
};

/**
 * Get pending requests sent by the current user.
 * @returns {Promise<Array<{ requestId, receiverId, sentAt }>>}
 */
export const getSentRequests = async () => {
  const requests = await get('/friends/requests/sent');
  return requests.map((r) => ({
    requestId: r.id,
    receiverId: r.friend.id,
    sentAt: r.createdAt,
  }));
};

/**
 * Send a friend request.
 * @param {string} friendEmail - email of the target user
 */
export const sendRequest = async (friendEmail) => {
  return post('/friends/request', { email: friendEmail });
};

/**
 * Accept a pending friend request.
 * @param {string} requestId - friendship ID
 */
export const acceptRequest = async (requestId) => {
  return post(`/friends/requests/${requestId}/accept`, {});
};

/**
 * Reject a pending friend request.
 * @param {string} requestId - friendship ID
 */
export const rejectRequest = async (requestId) => {
  return post(`/friends/requests/${requestId}/reject`, {});
};

/**
 * Remove an existing friend.
 * @param {string} friendId - user ID of the friend to remove
 */
export const removeFriend = async (friendId) => {
  return del(`/friends/${friendId}`);
};

/**
 * Search users by name or email (delegates to users endpoint).
 * @param {string} query
 * @returns {Promise<Array<{ id, name, email, avatar, requestStatus }>>}
 */
export const searchUsers = async (query) => {
  if (!query || query.length < 2) return [];
  const { get: apiGet } = await import('../apiClient');

  // Get raw user list + current friendship context
  const [results, friends, sentRequests, pendingRequests] = await Promise.all([
    apiGet(`/users/search?q=${encodeURIComponent(query)}`),
    get('/friends').catch(() => []),
    get('/friends/requests/sent').catch(() => []),
    get('/friends/requests/pending').catch(() => []),
  ]);

  return results.map((u) => {
    let requestStatus = 'none';
    if (friends.some((f) => String(f.id) === String(u.id))) requestStatus = 'friend';
    else if (sentRequests.some((r) => String(r.friend?.id) === String(u.id))) requestStatus = 'pending_sent';
    else if (pendingRequests.some((r) => String(r.user?.id) === String(u.id))) requestStatus = 'pending_received';
    return { ...u, requestStatus };
  });
};
