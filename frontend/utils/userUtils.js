/**
 * @file userUtils.js
 * @description Utility functions to derive display data from backend user objects.
 * The backend does not store initials or avatarColor — we compute them client-side.
 */

/**
 * Derive initials from a display name.
 * E.g. "Sara Benali" → "SB", "Omar" → "OM", "" → "?"
 * @param {string} name
 * @returns {string} 1-2 uppercase letters
 */
export const getInitials = (name) => {
  if (!name || typeof name !== 'string') return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) {
    // Single word: take first 2 chars
    return parts[0].substring(0, 2).toUpperCase();
  }
  // Multiple words: first letter of first + first letter of last
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/**
 * Generate a deterministic avatar background color from a user ID.
 * Same ID always produces the same color.
 * @param {string} id
 * @returns {string} hex color
 */
const AVATAR_COLORS = [
  '#38bdf8', // sky
  '#a78bfa', // violet
  '#34d399', // emerald
  '#f472b6', // pink
  '#fb923c', // orange
  '#facc15', // yellow
  '#60a5fa', // blue
  '#f87171', // red
  '#4ade80', // green
  '#c084fc', // purple
];

export const getAvatarColor = (id) => {
  if (!id) return AVATAR_COLORS[0];
  // Simple hash: sum char codes
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash + id.charCodeAt(i)) % AVATAR_COLORS.length;
  }
  return AVATAR_COLORS[hash];
};
