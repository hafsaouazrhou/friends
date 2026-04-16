/**
 * @file useAuth.jsx
 * @description Authentication hook. Integrates Redux auth state with the real backend API.
 * Replaces the mock session-based implementation.
 */

import { useDispatch, useSelector } from 'react-redux';
import {
  loginStart,
  loginSuccess,
  loginFailure,
  logout as logoutAction,
} from '../redux/auth_slice';
import * as authApi from '../services/api/endpoints/auth';
import tokenStore from '../services/api/tokenStore';

const useAuth = () => {
  const dispatch = useDispatch();
  const { error, loading, isLoggedIn, user } = useSelector((state) => state.auth);

  const login = async (email, password) => {
    if (!email || !password) {
      dispatch(loginFailure('Please fill in all fields'));
      return false;
    }
    dispatch(loginStart());
    try {
      const data = await authApi.login(email, password);
      // data = { user, access_token, refresh_token }
      dispatch(loginSuccess({ user: data.user }));
      return true;
    } catch (err) {
      dispatch(loginFailure(err.message || 'Login failed'));
      return false;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (_) {}
    dispatch(logoutAction());
  };

  /** Return the stored user ID from the JWT token store */
  const getCurrentUserId = () => tokenStore.getUserId();

  return { login, logout, error, loading, isLoggedIn, user, getCurrentUserId };
};

export default useAuth;
