/**
 * @file FriendRequestCard.jsx
 * @description Card showing an incoming friend request with Accept/Reject buttons.
 */

import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { formatDistanceToNow } from "../../utils/dateUtils";

const FriendRequestCard = ({ request, onAccept, onReject }) => {
  const [accepting, setAccepting] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const { sender, sentAt, requestId } = request;

  const handleAccept = async () => {
    setAccepting(true);
    await onAccept(requestId);
    setAccepting(false);
  };

  const handleReject = async () => {
    setRejecting(true);
    await onReject(requestId);
    setRejecting(false);
  };

  return (
    <View style={styles.card}>
      <View style={styles.avatarWrapper}>
        <View style={[styles.avatar, { backgroundColor: sender.avatarColor || "#38bdf8" }]}>
          <Text style={styles.avatarText}>{sender.initials || "?"}</Text>
        </View>
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{sender.name}</Text>
        <Text style={styles.email}>{sender.email}</Text>
        <Text style={styles.time}>{formatDistanceToNow(sentAt)} ago</Text>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.btn, styles.acceptBtn]}
          onPress={handleAccept}
          disabled={accepting || rejecting}
        >
          {accepting ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={styles.acceptText}>✓</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.rejectBtn]}
          onPress={handleReject}
          disabled={accepting || rejecting}
        >
          {rejecting ? (
            <ActivityIndicator size="small" color="#ef4444" />
          ) : (
            <Text style={styles.rejectText}>✕</Text>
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
  avatarWrapper: { marginRight: 12 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: "white", fontWeight: "700", fontSize: 17 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: "600", color: "#1f2937", marginBottom: 2 },
  email: { fontSize: 12, color: "#9ca3af", marginBottom: 2 },
  time: { fontSize: 12, color: "#6b7280" },
  buttons: { flexDirection: "row", gap: 8 },
  btn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  acceptBtn: { backgroundColor: "#22c55e" },
  rejectBtn: { backgroundColor: "#fee2e2", borderWidth: 1, borderColor: "#fecaca" },
  acceptText: { color: "white", fontWeight: "700", fontSize: 16 },
  rejectText: { color: "#ef4444", fontWeight: "700", fontSize: 14 },
});

export default FriendRequestCard;
