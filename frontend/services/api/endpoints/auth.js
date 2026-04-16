/**
 * @file auth.js
 * @description Auth API endpoints — wired to the real NestJS backend.
 * Replaces the previous mock implementation.
 *
 * Backend routes (prefix: /api):
 *   POST /auth/register  → { name, email, password }
 *   POST /auth/login     → { email, password }
 *   POST /auth/logout    → Bearer token required
 *   POST /auth/refresh   → { refresh_token }
 */

import { post } from '../apiClient';
import tokenStore from '../tokenStore';

/**
 * Login with email + password.
 * Persists the JWT tokens in tokenStore.
 * @returns {Promise<{ user, access_token, refresh_token }>}
 */
export const login = async (email, password) => {
  const data = await post('/auth/login', { email, password });
  // data shape: { user, access_token, refresh_token }
  tokenStore.set(data.access_token, data.refresh_token, data.user.id);
  return data;
};

/**
 * Register a new account.
 * Persists the JWT tokens in tokenStore.
 * @returns {Promise<{ user, access_token, refresh_token }>}
 */
export const register = async (name, email, password) => {
  const data = await post('/auth/register', { name, email, password });
  tokenStore.set(data.access_token, data.refresh_token, data.user.id);
  return data;
};

/**
 * Logout the current user. Clears local token store.
 */
export const logout = async () => {
  try {
    await post('/auth/logout', {});
  } catch (_) {
    // Always clear tokens locally, even if the server call fails
  } finally {
    tokenStore.clear();
  }
};

/**
 * Refresh the access token using the stored refresh token.
 * @returns {Promise<{ access_token, refresh_token }>}
 */
export const refreshToken = async () => {
  const rt = tokenStore.getRefreshToken();
  if (!rt) throw new Error('No refresh token available');
  const data = await post('/auth/refresh', { refresh_token: rt });
  tokenStore.set(data.access_token, data.refresh_token, tokenStore.getUserId());
  return data;
};
