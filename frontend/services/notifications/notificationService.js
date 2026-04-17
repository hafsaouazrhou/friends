/**
 * @file notificationService.js
 * @description Lightweight notification helper (no extra deps).
 * Uses in-app alerts as a fallback when push notifications aren't configured.
 */

import { Alert, Platform } from "react-native";

class NotificationService {
  constructor() {
    this._lastShownAtByKey = new Map();
  }

  /**
   * Show a de-duplicated in-app notification.
   * @param {string} key - unique key to rate-limit
   * @param {string} title
   * @param {string} message
   * @param {number} [cooldownMs=60000]
   */
  notifyOnce(key, title, message, cooldownMs = 60_000) {
    const now = Date.now();
    const last = this._lastShownAtByKey.get(key) || 0;
    if (now - last < cooldownMs) return;
    this._lastShownAtByKey.set(key, now);

    // Alert is the most reliable "notification" without extra libraries.
    // On Android, Alert behaves like a dialog; keep it short to avoid annoyance.
    Alert.alert(title, message);
  }

  reset() {
    this._lastShownAtByKey.clear();
  }
}

const notificationService = new NotificationService();
export default notificationService;

