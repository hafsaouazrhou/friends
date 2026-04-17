import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import notificationService from "../services/notifications/notificationService";
import {
  fetchPendingRequests,
  selectPendingRequests,
} from "../redux/friends_slice";
import { fetchPrivacySettings, selectPrivacySettings } from "../redux/location_slice";

/**
 * In-app notifications for Expo Go:
 * - Poll pending friend requests and show Alert when new ones arrive
 * - Respects privacySettings.notifyNewRequests
 */
export default function useInAppNotifications() {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((s) => s.auth.isLoggedIn);
  const pending = useSelector(selectPendingRequests);
  const privacySettings = useSelector(selectPrivacySettings);

  const seenRequestIdsRef = useRef(new Set());

  // Load settings + initial pending list, then poll.
  useEffect(() => {
    if (!isLoggedIn) return;

    dispatch(fetchPrivacySettings());
    dispatch(fetchPendingRequests());

    const id = setInterval(() => {
      dispatch(fetchPendingRequests());
    }, 10_000);

    return () => clearInterval(id);
  }, [dispatch, isLoggedIn]);

  // Show alerts for new requests.
  useEffect(() => {
    if (!isLoggedIn) return;
    if (!privacySettings?.notifyNewRequests) return;
    if (!Array.isArray(pending) || pending.length === 0) return;

    for (const r of pending) {
      const requestId = r?.requestId;
      if (!requestId) continue;
      if (seenRequestIdsRef.current.has(requestId)) continue;

      seenRequestIdsRef.current.add(requestId);
      const senderName = r?.sender?.name || r?.sender?.email || "Quelqu’un";

      notificationService.notifyOnce(
        `friendRequest:${requestId}`,
        "Nouvelle invitation",
        `${senderName} vous a envoyé une invitation.`,
        0
      );
    }
  }, [isLoggedIn, pending, privacySettings]);
}

