/**
 * @file DrawerNavigator.jsx
 * @description Main drawer navigator with Dashboard, Map, Profile, Settings.
 * Initializes WebSocket + data on mount. Shows badge on Profile for pending requests.
 */

import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { useDispatch, useSelector } from "react-redux";

import Dashboard from "../screens/dashboard.jsx";
import Map from "../screens/users/map.jsx";
import Profile from "../screens/users/profile.jsx";
import Settings from "../screens/users/settings.jsx";
import { fetchFriends, fetchPendingRequests, selectPendingCount } from "../redux/friends_slice";
import { fetchFriendLocations, fetchPrivacySettings } from "../redux/location_slice";
import useWebSocket from "../hooks/useWebSocket";

const Drawer = createDrawerNavigator();

const BadgeLabel = ({ label, count }) => (
  <View style={styles.labelRow}>
    <Text style={styles.label}>{label}</Text>
    {count > 0 && (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{count > 9 ? "9+" : count}</Text>
      </View>
    )}
  </View>
);

const DrawerNavigator = () => {
  const dispatch = useDispatch();
  const pendingCount = useSelector(selectPendingCount);

  // Connect WebSocket & subscribe to events
  useWebSocket();

  useEffect(() => {
    dispatch(fetchFriends());
    dispatch(fetchPendingRequests());
    dispatch(fetchFriendLocations());
    dispatch(fetchPrivacySettings()); // sync isSharing + sharingMode from backend
  }, [dispatch]);

  return (
    <Drawer.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerShown: true,
        drawerStyle: { backgroundColor: "#0f172a", width: 240 },
        drawerLabelStyle: { color: "white", fontSize: 15 },
        drawerActiveTintColor: "#38bdf8",
        drawerInactiveTintColor: "#94a3b8",
        headerStyle: { backgroundColor: "#0f172a" },
        headerTintColor: "white",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Drawer.Screen
        name="Dashboard"
        component={Dashboard}
        options={{ title: "🏠 Home", headerTitle: "GeoApp" }}
      />
      <Drawer.Screen
        name="Map"
        component={Map}
        options={{ title: "🗺️ Map", headerTitle: "Live Map" }}
      />
      <Drawer.Screen
        name="Profile"
        component={Profile}
        options={{
          title: "Profile",
          headerTitle: "My Profile",
          drawerLabel: () => <BadgeLabel label="👤 Profile" count={pendingCount} />,
        }}
      />
      <Drawer.Screen
        name="Settings"
        component={Settings}
        options={{ title: "⚙️ Settings", headerTitle: "Settings" }}
      />
    </Drawer.Navigator>
  );
};

const styles = StyleSheet.create({
  labelRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { color: "white", fontSize: 15 },
  badge: {
    backgroundColor: "#ef4444",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 5,
  },
  badgeText: { color: "white", fontSize: 11, fontWeight: "700" },
});

export default DrawerNavigator;
