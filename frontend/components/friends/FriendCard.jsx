/**
 * @file FriendCard.jsx
 * @description Displays a friend with online status, last location, and actions.
 *
 * @param {object} props.friend - Friend object from Redux
 * @param {function} props.onViewMap - Navigate to map centered on friend
 * @param {function} props.onRemove - Remove friend callback
 */

import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator,
} from "react-native";
import { formatDistanceToNow } from "../../utils/dateUtils";
import { getInitials, getAvatarColor } from "../../utils/userUtils";

const AvatarCircle = ({ initials, color, size = 48 }) => (
  <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
    <Text style={[styles.avatarText, { fontSize: size * 0.35 }]}>{initials}</Text>
  </View>
);

const OnlineDot = ({ isOnline }) => (
  <View style={[styles.onlineDot, { backgroundColor: isOnline ? "#22c55e" : "#9ca3af" }]} />
);

const FriendCard = ({ friend, onViewMap, onRemove }) => {
  const [removing, setRemoving] = useState(false);

  // isOnline comes at root level from the backend GET /friends response
  const isOnline = friend.isOnline ?? friend.location?.isOnline ?? false;
  const lastSeen = friend.lastActive || friend.location?.lastSeen;
  const lastSeenText = isOnline
    ? "Online now"
    : lastSeen
    ? `Last seen ${formatDistanceToNow(lastSeen)}`
    : "Last seen a while ago";

  // Derive display data from backend fields
  const initials = getInitials(friend.name);
  const avatarColor = getAvatarColor(friend.id);

  const handleRemove = () => {
    Alert.alert(
      "Remove Friend",
      `Remove ${friend.name} from your friends?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            setRemoving(true);
            await onRemove(friend.id);
            setRemoving(false);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.avatarWrapper}>
        <AvatarCircle initials={initials} color={avatarColor} />
        <OnlineDot isOnline={isOnline} />
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{friend.name}</Text>
        <Text style={styles.status}>{lastSeenText}</Text>
        {friend.location?.latitude ? (
          <Text style={styles.locationText}>
            📍 {parseFloat(friend.location.latitude).toFixed(4)}, {parseFloat(friend.location.longitude).toFixed(4)}
          </Text>
        ) : (
          <Text style={styles.locationText}>📍 Location hidden</Text>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.mapBtn} onPress={() => onViewMap(friend)}>
          <Text style={styles.mapBtnText}>Map</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.removeBtn} onPress={handleRemove} disabled={removing}>
          {removing ? (
            <ActivityIndicator size="small" color="#ef4444" />
          ) : (
            <Text style={styles.removeBtnText}>✕</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarWrapper: { position: "relative", marginRight: 12 },
  avatar: { justifyContent: "center", alignItems: "center" },
  avatarText: { color: "white", fontWeight: "700" },
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "white",
  },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: "600", color: "#1f2937", marginBottom: 2 },
  status: { fontSize: 13, color: "#6b7280", marginBottom: 2 },
  locationText: { fontSize: 12, color: "#9ca3af" },
  actions: { flexDirection: "row", alignItems: "center", gap: 8 },
  mapBtn: {
    backgroundColor: "#e0f2fe",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  mapBtnText: { color: "#0284c7", fontWeight: "600", fontSize: 13 },
  removeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#fee2e2",
    justifyContent: "center",
    alignItems: "center",
  },
  removeBtnText: { color: "#ef4444", fontWeight: "700", fontSize: 14 },
});

export default FriendCard;
