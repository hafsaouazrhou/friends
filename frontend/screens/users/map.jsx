/**
 * @file map.jsx
 * @description Full map screen with friend markers, own position marker, live updates, and bottom sheet.
 *
 * Architecture of location data:
 *   - friends_slice  → list of friends { id, name, email, isOnline, lastActive }
 *   - location_slice → friendLocations [{ userId, latitude, longitude, timestamp }]
 *   - location_slice → currentPosition { latitude, longitude }  ← our own GPS position
 *
 * We merge the two to build enriched friend objects for the markers.
 */

import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  Platform, Animated, ScrollView,
} from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT } from "react-native-maps";
import { useSelector, useDispatch } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";

import FriendMarker from "../../components/map/FriendMarker";
import { selectFriends, fetchFriends } from "../../redux/friends_slice";
import {
  selectCurrentPosition,
  selectIsSharing,
  selectFriendLocations,
  toggleLocationSharing,
  fetchFriendLocations,
} from "../../redux/location_slice";
import useWebSocket from "../../hooks/useWebSocket";
import useLocation from "../../hooks/useLocation";
import { distanceKm, formatDistanceToNow } from "../../utils/dateUtils";
import { getInitials, getAvatarColor } from "../../utils/userUtils";

const DEFAULT_DELTA = { latitudeDelta: 0.05, longitudeDelta: 0.05 };
const CASABLANCA    = { latitude: 33.5731, longitude: -7.5898 };

export default function MapScreen({ navigation }) {
  const dispatch   = useDispatch();
  const mapRef     = useRef(null);
  const friends    = useSelector(selectFriends);
  const friendLocations = useSelector(selectFriendLocations); // [{ userId, latitude, longitude, ... }]
  const currentPosition = useSelector(selectCurrentPosition);
  const isSharing  = useSelector(selectIsSharing);
  const authUser   = useSelector((s) => s.auth.user);
  const { isConnected } = useWebSocket();
  const { currentCoords } = useLocation();

  const [following, setFollowing]   = useState(false);
  const [sheetOpen, setSheetOpen]   = useState(false);
  const sheetAnim = useRef(new Animated.Value(0)).current;

  // ── Load data on focus ──────────────────────────────────────────────────────
  useFocusEffect(
    useCallback(() => {
      dispatch(fetchFriends());
      dispatch(fetchFriendLocations());
    }, [dispatch])
  );

  // ── Auto-center on own position when it becomes available ──────────────────
  const hasCenteredRef = useRef(false);
  useEffect(() => {
    if (!hasCenteredRef.current && currentCoords && mapRef.current) {
      mapRef.current.animateToRegion({
        ...currentCoords,
        ...DEFAULT_DELTA,
      }, 800);
      hasCenteredRef.current = true;
    }
  }, [currentCoords]);

  // ── Follow mode ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (following && currentCoords && mapRef.current) {
      mapRef.current.animateToRegion({
        ...currentCoords,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 500);
    }
  }, [currentCoords, following]);

  // ── Merge friends + friendLocations ────────────────────────────────────────
  // friendLocations is a flat array of { userId, latitude, longitude }
  // friends is a flat array of { id, name, isOnline, ... }
  // We join on id === userId to get enriched friend objects
  const enrichedFriends = useMemo(() => {
    const MAX_AGE_MS = 5 * 60 * 1000;
    const now = Date.now();
    return friends
      .filter((friend) => String(friend.id) !== String(authUser?.id))
      .filter((friend) => friend.isOnline) // don't show offline users
      .map((friend) => {
        const loc = friendLocations.find((l) => String(l.userId) === String(friend.id));
        if (!loc || loc.latitude == null || loc.longitude == null) return { ...friend, location: null };
        const tsMs = loc.timestamp ? Date.parse(loc.timestamp) : 0;
        if (!tsMs || !Number.isFinite(tsMs) || (now - tsMs) > MAX_AGE_MS) {
          return { ...friend, location: null }; // ignore stale
        }
        return {
          ...friend,
          location: {
            latitude:  parseFloat(loc.latitude),
            longitude: parseFloat(loc.longitude),
            timestamp: loc.timestamp,
            isMoving:  loc.isMoving,
          },
        };
      })
      .filter((f) => f.location !== null && !isNaN(f.location.latitude) && !isNaN(f.location.longitude)); // only valid coords
  }, [friends, friendLocations]);

  // ── Sorted by distance from me ─────────────────────────────────────────────
  const friendsWithDistance = useMemo(() =>
    enrichedFriends
      .map((f) => ({
        ...f,
        distance: currentCoords
          ? distanceKm(
              parseFloat(currentCoords.latitude), parseFloat(currentCoords.longitude),
              f.location.latitude, f.location.longitude
            )
          : 999,
      }))
      .sort((a, b) => a.distance - b.distance),
    [enrichedFriends, currentCoords]
  );

  const nearbyFriends = friendsWithDistance.filter((f) => f.distance <= 1);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const toggleSheet = () => {
    const toValue = sheetOpen ? 0 : 1;
    Animated.spring(sheetAnim, { toValue, useNativeDriver: false, bounciness: 4 }).start();
    setSheetOpen(!sheetOpen);
  };

  const sheetHeight = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [64, 300],
  });

  const centerOnMe = () => {
    if (mapRef.current && currentCoords) {
      mapRef.current.animateToRegion({
        ...currentCoords,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 600);
    }
  };

  const handleFriendMarkerPress = (friend) => {
    if (mapRef.current && friend.location) {
      mapRef.current.animateToRegion({
        latitude:  friend.location.latitude,
        longitude: friend.location.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }, 600);
    }
  };

  const handleToggleSharing = () => dispatch(toggleLocationSharing(!isSharing));

  // ── Own-position display helpers ───────────────────────────────────────────
  const myInitials   = getInitials(authUser?.name || "You");
  const myCoords     = currentCoords || currentPosition;
  const initialRegion = {
    latitude: parseFloat(myCoords?.latitude || CASABLANCA.latitude),
    longitude: parseFloat(myCoords?.longitude || CASABLANCA.longitude),
    ...DEFAULT_DELTA,
  };

  return (
    <View style={styles.container}>
      {/* ── Map ── */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={initialRegion}
        showsUserLocation={false}         // we draw our own marker below
        showsMyLocationButton={false}
        onTouchStart={() => setFollowing(false)}
      >
        {/* ── Own position marker ───────────────────────────────────── */}
        {myCoords && myCoords.latitude != null && myCoords.longitude != null && (
          <Marker
            key="my-location"
            identifier="my-location"
            coordinate={{
              latitude: parseFloat(myCoords.latitude),
              longitude: parseFloat(myCoords.longitude)
            }}
            anchor={{ x: 0.5, y: 0.5 }}
            zIndex={999}
          >
            <View style={styles.myMarkerOuter}>
              {/* Pulse ring */}
              <View style={styles.myMarkerPulse} />
              {/* Avatar bubble */}
              <View style={styles.myMarkerBubble}>
                <Text style={styles.myMarkerInitials}>{myInitials}</Text>
              </View>
              {/* "You" label */}
              <View style={styles.myMarkerLabel}>
                <Text style={styles.myMarkerLabelText}>You</Text>
              </View>
            </View>
          </Marker>
        )}

        {/* ── Friend markers ────────────────────────────────────────── */}
        {friendsWithDistance.map((friend) => (
          <FriendMarker
            key={friend.id}
            friend={friend}
            onPress={handleFriendMarkerPress}
          />
        ))}
      </MapView>

      {/* ── Status bar ── */}
      <View style={styles.statusBar}>
        <View style={[styles.statusDot, { backgroundColor: isConnected ? "#22c55e" : "#f59e0b" }]} />
        <Text style={styles.statusText}>
          {isConnected ? "Live" : "Connecting..."}
        </Text>
        <Text style={styles.nearbyText}>
          {nearbyFriends.length} nearby
        </Text>
      </View>

      {/* ── FAB buttons ── */}
      <View style={styles.fabs}>
        {/* Center on me */}
        <TouchableOpacity
          style={[styles.fab, following && styles.fabActive]}
          onPress={() => { setFollowing(!following); centerOnMe(); }}
        >
          <Text style={styles.fabIcon}>🎯</Text>
        </TouchableOpacity>

        {/* Toggle sharing */}
        <TouchableOpacity
          style={[styles.fab, isSharing ? styles.fabSharing : styles.fabNotSharing]}
          onPress={handleToggleSharing}
        >
          <Text style={styles.fabIcon}>{isSharing ? "📡" : "🔕"}</Text>
        </TouchableOpacity>
      </View>

      {/* ── Bottom sheet ── */}
      <Animated.View style={[styles.bottomSheet, { height: sheetHeight }]}>
        <TouchableOpacity style={styles.sheetHandle} onPress={toggleSheet}>
          <View style={styles.handleBar} />
          <Text style={styles.sheetTitle}>
            {sheetOpen ? "Friends on Map" : `${friendsWithDistance.length} Friends Visible`}
          </Text>
        </TouchableOpacity>

        {sheetOpen && (
          <FlatList
            data={friendsWithDistance}
            keyExtractor={(f) => String(f.id)}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.sheetRow}
                onPress={() => handleFriendMarkerPress(item)}
              >
                <View style={[styles.sheetAvatar, { backgroundColor: getAvatarColor(item.id) }]}>
                  <Text style={styles.sheetInitials}>{getInitials(item.name)}</Text>
                </View>
                <View style={styles.sheetInfo}>
                  <Text style={styles.sheetName}>{item.name}</Text>
                  <Text style={styles.sheetDist}>
                    {item.distance < 1
                      ? `${Math.round(item.distance * 1000)}m away`
                      : `${item.distance.toFixed(1)}km away`}
                  </Text>
                </View>
                <View style={[styles.onlineDot, {
                  backgroundColor: (item.isOnline ?? item.location?.isOnline) ? "#22c55e" : "#9ca3af"
                }]} />
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={styles.emptySheet}>No friends sharing location right now</Text>
            }
          />
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },

  // ── Own position marker ────────────────────────────────────────────────────
  myMarkerOuter: {
    alignItems: "center",
    justifyContent: "center",
  },
  myMarkerPulse: {
    position: "absolute",
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "rgba(56, 189, 248, 0.25)",
    borderWidth: 1.5,
    borderColor: "rgba(56, 189, 248, 0.5)",
  },
  myMarkerBubble: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#0ea5e9",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "white",
    shadowColor: "#0ea5e9",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 6,
  },
  myMarkerInitials: {
    color: "white",
    fontWeight: "800",
    fontSize: 14,
  },
  myMarkerLabel: {
    marginTop: 4,
    backgroundColor: "#0ea5e9",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  myMarkerLabelText: {
    color: "white",
    fontSize: 11,
    fontWeight: "700",
  },

  // ── Status bar ─────────────────────────────────────────────────────────────
  statusBar: {
    position: "absolute",
    top: Platform.OS === "ios" ? 54 : 14,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    gap: 6,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: "600", color: "#374151" },
  nearbyText: { fontSize: 12, color: "#9ca3af", marginLeft: 4 },

  // ── FAB buttons ────────────────────────────────────────────────────────────
  fabs: {
    position: "absolute",
    right: 16,
    bottom: 100,
    gap: 12,
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  fabActive:     { backgroundColor: "#e0f2fe" },
  fabSharing:    { backgroundColor: "#dcfce7" },
  fabNotSharing: { backgroundColor: "#fee2e2" },
  fabIcon: { fontSize: 20 },

  // ── Bottom sheet ────────────────────────────────────────────────────────────
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    overflow: "hidden",
  },
  sheetHandle: {
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#e5e7eb",
    marginBottom: 8,
  },
  sheetTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1f2937",
    textAlign: "center",
  },
  sheetRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f9fafb",
  },
  sheetAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  sheetInitials: { color: "white", fontWeight: "700", fontSize: 14 },
  sheetInfo: { flex: 1 },
  sheetName: { fontSize: 14, fontWeight: "600", color: "#1f2937" },
  sheetDist: { fontSize: 12, color: "#6b7280" },
  onlineDot: { width: 10, height: 10, borderRadius: 5 },
  emptySheet: { textAlign: "center", color: "#9ca3af", padding: 20, fontSize: 14 },
});
