/**
 * @file apiClient.js
 * @description Centralized HTTP client for the NestJS backend.
 * Handles base URL, Authorization headers, JSON parsing, and error normalization.
 */

import tokenStore from './tokenStore';
import Constants from 'expo-constants';

// ─── Configuration ────────────────────────────────────────────────────────────

/**
 * Resolve the backend base URL automatically.
 *
 * In development (Expo Go / Metro):
 *   - `Constants.expoConfig.hostUri` contains the Metro server address, e.g. "192.168.3.75:8081"
 *   - We extract the host part and point to port 3000 (NestJS backend).
 *
 * In production builds:
 *   - Replace the fallback string with your real deployed API URL.
 */
const getBaseUrl = () => {
  const hostUri = Constants.expoConfig?.hostUri; // e.g. "192.168.3.75:8081"
  if (hostUri) {
    const host = hostUri.split(':')[0]; // extract IP only
    return `http://${host}:3000/api`;
  }
  // Fallback for production builds — replace with your real API URL
  return 'http://localhost:3000/api';
};

export const API_BASE_URL = getBaseUrl();

// ─── Core Request Helper ──────────────────────────────────────────────────────

/**
 * Perform a fetch request against the API.
 * Automatically injects the Authorization header when a token is available.
 * Throws a normalized Error on non-2xx responses.
 *
 * @param {string} path     - e.g. "/auth/login"
 * @param {object} options  - standard fetch options (method, body, …)
 * @returns {Promise<any>}  - parsed JSON body
 */
const request = async (path, options = {}) => {
  const url = `${API_BASE_URL}${path}`;

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  // Inject Bearer token if available
  const authHeader = tokenStore.getAuthHeader();
  if (authHeader) {
    headers['Authorization'] = authHeader;
  }

  const response = await fetch(url, { ...options, headers });

  // Parse body (even on errors, the backend may return a JSON message)
  let data;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    // NestJS error shape: { message, statusCode, error }
    const message =
      (typeof data === 'object' && (data.message || data.error)) ||
      `HTTP ${response.status}`;
    throw new Error(Array.isArray(message) ? message.join(', ') : message);
  }

  // The global TransformInterceptor wraps responses in { data, message, success }
  return typeof data === 'object' && 'data' in data ? data.data : data;
};

// ─── HTTP Verb Helpers ────────────────────────────────────────────────────────

export const get = (path) => request(path, { method: 'GET' });

export const post = (path, body) =>
  request(path, { method: 'POST', body: JSON.stringify(body) });

export const put = (path, body) =>
  request(path, { method: 'PUT', body: JSON.stringify(body) });

export const patch = (path, body) =>
  request(path, { method: 'PATCH', body: JSON.stringify(body) });

export const del = (path) => request(path, { method: 'DELETE' });

export default { get, post, put, patch, del };
