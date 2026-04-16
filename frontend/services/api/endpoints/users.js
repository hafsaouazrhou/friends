/**
 * @file users.js
 * @description User profile API endpoints — wired to the real NestJS backend.
 *
 * Backend routes (prefix: /api, all require Bearer token):
 *   GET    /users/me            → profil de l'utilisateur connecté
 *   PUT    /users/me            → { name?, avatar? } mise à jour profil
 *   PATCH  /users/me/password   → { oldPassword, newPassword } changement mdp
 *   DELETE /users/me            → suppression du compte
 *   GET    /users/search?q=     → recherche par nom ou email
 *   GET    /users/:id           → profil d'un autre utilisateur
 */

import { get, post, put, del } from '../apiClient';
import { patch } from '../apiClient';
import tokenStore from '../tokenStore';

/**
 * Get the current user's own profile via /users/me
 */
export const getMe = async () => {
  return get('/users/me');
};

/**
 * Get a user by ID.
 * @param {string} id
 */
export const getUserById = async (id) => {
  return get(`/users/${id}`);
};

/**
 * @deprecated Use getMe() instead.
 * Kept for backwards compatibility.
 */
export const getProfile = async () => {
  return getMe();
};

/**
 * Update the current user's profile (name and/or avatar).
 * @param {{ name?: string, avatar?: string }} fields
 */
export const updateProfile = async (fields) => {
  return put('/users/me', fields);
};

/**
 * Change the current user's password.
 * @param {string} oldPassword
 * @param {string} newPassword
 */
export const changePassword = async (oldPassword, newPassword) => {
  return patch('/users/me/password', { oldPassword, newPassword });
};

/**
 * Delete the current user's account permanently.
 * The caller must also dispatch logout() to clear local state.
 */
export const deleteAccount = async () => {
  return del('/users/me');
};

/**
 * Search for users by name or email.
 * @param {string} query
 * @returns {Promise<Array<{ id, name, email, avatar, isOnline }>>}
 */
export const searchUsers = async (query) => {
  if (!query || query.length < 2) return [];
  return get(`/users/search?q=${encodeURIComponent(query)}`);
};
