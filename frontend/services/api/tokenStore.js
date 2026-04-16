/**
 * @file tokenStore.js
 * @description JWT token store with AsyncStorage persistence.
 * Tokens are saved to disk so the user stays logged in across app restarts.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ACCESS:  'auth:access_token',
  REFRESH: 'auth:refresh_token',
  USER_ID: 'auth:user_id',
};

// ─── In-memory cache (fast access during a session) ──────────────────────────

let _accessToken  = null;
let _refreshToken = null;
let _userId       = null;

// ─── Async persistence helpers ────────────────────────────────────────────────

/** Load tokens from AsyncStorage into memory. Call once at app startup. */
const hydrate = async () => {
  try {
    const [access, refresh, userId] = await AsyncStorage.multiGet([
      KEYS.ACCESS, KEYS.REFRESH, KEYS.USER_ID,
    ]);
    _accessToken  = access[1]  || null;
    _refreshToken = refresh[1] || null;
    _userId       = userId[1]  || null;
  } catch (_) {
    // Ignore storage errors — treat as unauthenticated
  }
};

/** Persist tokens to AsyncStorage. */
const persist = async (access, refresh, userId) => {
  try {
    await AsyncStorage.multiSet([
      [KEYS.ACCESS,  access  || ''],
      [KEYS.REFRESH, refresh || ''],
      [KEYS.USER_ID, userId  || ''],
    ]);
  } catch (_) {}
};

/** Remove tokens from AsyncStorage. */
const purge = async () => {
  try {
    await AsyncStorage.multiRemove([KEYS.ACCESS, KEYS.REFRESH, KEYS.USER_ID]);
  } catch (_) {}
};

// ─── Public API ───────────────────────────────────────────────────────────────

export const tokenStore = {
  /**
   * Load tokens from disk into memory.
   * Must be awaited before any auth check at startup.
   */
  hydrate,

  /** Persist tokens after a successful login/register */
  set: (accessToken, refreshToken, userId) => {
    _accessToken  = accessToken;
    _refreshToken = refreshToken;
    _userId       = userId;
    persist(accessToken, refreshToken, userId);
  },

  /** Clear all tokens on logout */
  clear: () => {
    _accessToken  = null;
    _refreshToken = null;
    _userId       = null;
    purge();
  },

  getAccessToken:  () => _accessToken,
  getRefreshToken: () => _refreshToken,
  getUserId:       () => _userId,
  isAuthenticated: () => !!_accessToken,

  /** Return the Bearer header value */
  getAuthHeader: () => (_accessToken ? `Bearer ${_accessToken}` : null),
};

export default tokenStore;
