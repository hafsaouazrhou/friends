/**
 * @file UserSearchResult.jsx
 * @description Row item shown in the "Add Friends" search results.
 */

import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";

/**
 * @param {object} props.user - User object with requestStatus
 * @param {function} props.onAdd - Callback to send friend request
 */
const UserSearchResult = ({ user, onAdd }) => {
  const [loading, setLoading] = useState(false);
  const [localStatus, setLocalStatus] = useState(user.requestStatus);

  const handleAdd = async () => {
    setLoading(true);
    // Pass both id (for local tracking) and email (for backend API call)
    await onAdd(user.id, user.email);
    setLocalStatus("pending_sent");
    setLoading(false);
  };

  const renderButton = () => {
    if (localStatus === "friend") {
      return (
        <View style={[styles.badge, styles.friendBadge]}>
          <Text style={styles.friendText}>Friends</Text>
        </View>
      );
    }
    if (localStatus === "pending_sent") {
      return (
        <View style={[styles.badge, styles.pendingBadge]}>
          <Text style={styles.pendingText}>Pending</Text>
        </View>
      );
    }
    if (localStatus === "pending_received") {
      return (
        <View style={[styles.badge, styles.pendingBadge]}>
          <Text style={styles.pendingText}>Respond</Text>
        </View>
      );
    }
    return (
      <TouchableOpacity style={styles.addBtn} onPress={handleAdd} disabled={loading}>
        {loading ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <Text style={styles.addBtnText}>+ Add</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.row}>
      <View style={[styles.avatar, { backgroundColor: user.avatarColor || "#38bdf8" }]}>
        <Text style={styles.avatarText}>{user.initials || "?"}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </View>
      {renderButton()}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: { color: "white", fontWeight: "700", fontSize: 16 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: "600", color: "#1f2937" },
  email: { fontSize: 13, color: "#9ca3af", marginTop: 2 },
  addBtn: {
    backgroundColor: "#38bdf8",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    minWidth: 60,
    alignItems: "center",
  },
  addBtnText: { color: "white", fontWeight: "700", fontSize: 13 },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  friendBadge: { backgroundColor: "#dcfce7" },
  pendingBadge: { backgroundColor: "#fef9c3" },
  friendText: { color: "#16a34a", fontWeight: "600", fontSize: 12 },
  pendingText: { color: "#a16207", fontWeight: "600", fontSize: 12 },
});

export default UserSearchResult;
