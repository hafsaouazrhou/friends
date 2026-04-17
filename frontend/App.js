import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { Provider, useDispatch, useSelector } from 'react-redux';
import store from './redux/store';
import StackNavigator from './navigation/StackNavigator';
import DrawerNavigator from './navigation/DrawerNavigator';
import tokenStore from './services/api/tokenStore';
import { loginSuccess } from './redux/auth_slice';
import { getMe } from './services/api/endpoints/users';
import usePushNotifications from './hooks/usePushNotifications';
import useInAppNotifications from './hooks/useInAppNotifications';

/**
 * Tries to rehydrate the user session from persisted tokens.
 * Calls GET /users/me with the stored access token.
 * On success → dispatches loginSuccess and shows the app.
 * On failure / no token → shows the login screen.
 */
function RootNavigator() {
  const dispatch  = useDispatch();
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const [booting, setBooting] = useState(true);

  usePushNotifications();
  useInAppNotifications();

  useEffect(() => {
    const rehydrate = async () => {
      // Load persisted tokens from AsyncStorage into memory
      await tokenStore.hydrate();

      if (tokenStore.isAuthenticated()) {
        try {
          // Validate token + get fresh user profile
          const user = await getMe();
          dispatch(loginSuccess({ user }));
        } catch (_) {
          // Token expired or invalid — clear it and go to login
          tokenStore.clear();
        }
      }
      setBooting(false);
    };

    rehydrate();
  }, [dispatch]);

  if (booting) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color="#38bdf8" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isLoggedIn ? <DrawerNavigator /> : <StackNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default function App() {
  return (
    <Provider store={store}>
      <RootNavigator />
    </Provider>
  );
}