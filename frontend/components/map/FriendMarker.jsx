/**
 * @file FriendMarker.jsx
 * @description Custom map marker for a friend.
 *
 * Expected prop shape (built in map.jsx by merging friends + friendLocations):
 *
 *   friend = {
 *     id, name, email, isOnline, lastActive,
 *     location: { latitude, longitude, timestamp, isMoving }
 *   }
 */

import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { Marker, Callout } from "react-native-maps";
import { formatDistanceToNow } from "../../utils/dateUtils";
import { getInitials, getAvatarColor } from "../../utils/userUtils";

const FriendMarker = ({ friend, onPress }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // isOnline comes from the root friend object (corrected by backend's 5-min threshold)
  const isOnline = friend.isOnline ?? false;

  useEffect(() => {
    if (!isOnline) return;
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.5, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,   duration: 900, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [isOnline, pulseAnim]);

  // Guard: needs a location with valid coords
  if (friend.location?.latitude == null || friend.location?.longitude == null) return null;

  const initials    = getInitials(friend.name);
  const avatarColor = getAvatarColor(friend.id);
  const lastSeenText = isOnline
    ? "🟢 Online now"
    : friend.lastActive
      ? `⚫ ${formatDistanceToNow(friend.lastActive)} ago`
      : `⚫ ${formatDistanceToNow(friend.location.timestamp)} ago`;

  return (
    <Marker
      key={String(friend.id)}
      identifier={String(friend.id)}
      coordinate={{
        latitude:  friend.location.latitude,
        longitude: friend.location.longitude,
      }}
      onPress={() => onPress && onPress(friend)}
    >
      <View style={styles.markerContainer}>
        {/* Pulse ring when online */}
        {isOnline && (
          <Animated.View
            style={[styles.pulse, { transform: [{ scale: pulseAnim }] }]}
          />
        )}

        {/* Avatar bubble */}
        <View style={[styles.bubble, { backgroundColor: avatarColor }]}>
          <Text style={styles.initials}>{initials}</Text>
        </View>

        {/* Online dot */}
        <View style={[styles.onlineDot, { backgroundColor: isOnline ? "#22c55e" : "#9ca3af" }]} />
      </View>

      <Callout tooltip onPress={() => onPress && onPress(friend)}>
        <View style={styles.callout}>
          <Text style={styles.calloutName}>{friend.name}</Text>
          <Text style={styles.calloutStatus}>{lastSeenText}</Text>
        </View>
      </Callout>
    </Marker>
  );
};

const styles = StyleSheet.create({
  markerContainer: { alignItems: "center", justifyContent: "center" },
  pulse: {
    position: "absolute",
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(34, 197, 94, 0.25)",
  },
  bubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2.5,
    borderColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  initials: { color: "white", fontWeight: "700", fontSize: 14 },
  onlineDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "white",
  },
  callout: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 10,
    minWidth: 150,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  calloutName:   { fontWeight: "700", fontSize: 14, color: "#1f2937", marginBottom: 3 },
  calloutStatus: { fontSize: 12, color: "#6b7280" },
});

export default FriendMarker;
