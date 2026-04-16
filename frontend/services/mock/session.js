/**
 * @file session.js
 * @description In-memory session management. Tracks current authenticated user.
 */

let _currentUserId = null;
let _authToken = null;

export const session = {
  set: (userId, token) => {
    _currentUserId = userId;
    _authToken = token;
  },
  clear: () => {
    _currentUserId = null;
    _authToken = null;
  },
  getUserId: () => _currentUserId,
  getToken: () => _authToken,
  isAuthenticated: () => !!_currentUserId,
};

export default session;
