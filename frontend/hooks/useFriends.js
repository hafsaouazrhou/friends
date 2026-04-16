/**
 * @file useFriends.js
 * @description Custom hook for all friend-related operations.
 */

import { useCallback, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchFriends,
  fetchPendingRequests,
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  removeFriend,
  searchUsers,
  clearSearch,
  selectFriends,
  selectPendingRequests,
  selectSearchResults,
  selectFriendsLoading,
  selectPendingCount,
  selectSentRequestIds,
} from "../redux/friends_slice";

export const useFriendsList = () => {
  const dispatch = useDispatch();
  const friends = useSelector(selectFriends);
  const loading = useSelector(selectFriendsLoading);

  useEffect(() => {
    dispatch(fetchFriends());
  }, [dispatch]);

  const refresh = useCallback(() => dispatch(fetchFriends()), [dispatch]);
  return { friends, loading, refresh };
};

export const usePendingRequests = () => {
  const dispatch = useDispatch();
  const requests = useSelector(selectPendingRequests);
  const pendingCount = useSelector(selectPendingCount);

  useEffect(() => {
    dispatch(fetchPendingRequests());
  }, [dispatch]);

  const refresh = useCallback(() => dispatch(fetchPendingRequests()), [dispatch]);
  return { requests, pendingCount, refresh };
};

export const useSearchUsers = (query) => {
  const dispatch = useDispatch();
  const results = useSelector(selectSearchResults);
  const searchLoading = useSelector((s) => s.friends.searchLoading);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query || query.length < 2) {
      dispatch(clearSearch());
      return;
    }
    debounceRef.current = setTimeout(() => {
      dispatch(searchUsers(query));
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, dispatch]);

  useEffect(() => () => dispatch(clearSearch()), [dispatch]);

  return { results, loading: searchLoading };
};

export const useSendRequest = () => {
  const dispatch = useDispatch();
  const sentRequestIds = useSelector(selectSentRequestIds);

  /**
   * Send a friend request.
   * @param {string} userId - ID of the target user (for tracking)
   * @param {string} email  - Email of the target user (sent to the backend)
   */
  const send = useCallback(async (userId, email) => {
    const result = await dispatch(sendFriendRequest({ userId, email }));
    if (sendFriendRequest.fulfilled.match(result)) return { success: true };
    return { success: false, error: result.payload };
  }, [dispatch]);

  return { send, sentRequestIds };
};

export const useRespondRequest = () => {
  const dispatch = useDispatch();

  const accept = useCallback(async (requestId) => {
    const result = await dispatch(acceptFriendRequest(requestId));
    return acceptFriendRequest.fulfilled.match(result);
  }, [dispatch]);

  const reject = useCallback(async (requestId) => {
    const result = await dispatch(rejectFriendRequest(requestId));
    return rejectFriendRequest.fulfilled.match(result);
  }, [dispatch]);

  const remove = useCallback(async (friendId) => {
    const result = await dispatch(removeFriend(friendId));
    return removeFriend.fulfilled.match(result);
  }, [dispatch]);

  return { accept, reject, remove };
};
