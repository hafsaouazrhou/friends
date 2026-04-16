/**
 * @file settings.jsx
 * @description Settings screen: location privacy, notifications, account actions.
 */

import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, Switch, ScrollView, Alert, TextInput,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../redux/auth_slice";
import {
  selectPrivacySettings,
  fetchPrivacySettings,
  savePrivacySettings,
  selectIsSharing,
  toggleLocationSharing,
} from "../../redux/location_slice";
import { changePassword, deleteAccount } from "../../services/api/endpoints/users";

const SectionHeader = ({ title }) => (
  <Text style={styles.sectionTitle}>{title}</Text>
);

const RowItem = ({ label, sublabel, right }) => (
  <View style={styles.row}>
    <View style={styles.rowLeft}>
      <Text style={styles.rowLabel}>{label}</Text>
      {sublabel ? <Text style={styles.rowSublabel}>{sublabel}</Text> : null}
    </View>
    {right}
  </View>
);

export default function Settings() {
  const dispatch = useDispatch();
  const privacySettings = useSelector(selectPrivacySettings);
  const isSharing = useSelector(selectIsSharing);
  const [notifyRequests, setNotifyRequests] = useState(privacySettings?.notifyNewRequests ?? true);
  const [notifyProximity, setNotifyProximity] = useState(privacySettings?.notifyProximity ?? true);
  const [sharingMode, setSharingMode] = useState(privacySettings?.sharingMode ?? "all_friends");

  useEffect(() => {
    dispatch(fetchPrivacySettings());
  }, [dispatch]);

  useEffect(() => {
    if (privacySettings) {
      setNotifyRequests(privacySettings.notifyNewRequests);
      setNotifyProximity(privacySettings.notifyProximity);
      setSharingMode(privacySettings.sharingMode);
    }
  }, [privacySettings]);

  const handleSharingModeChange = (mode) => {
    setSharingMode(mode);
    dispatch(savePrivacySettings({ sharingMode: mode }));
  };

  const handleToggleSharing = (val) => {
    dispatch(toggleLocationSharing(val));
  };

  const handleNotifyRequestsChange = (val) => {
    setNotifyRequests(val);
    dispatch(savePrivacySettings({ notifyNewRequests: val }));
  };

  const handleNotifyProximityChange = (val) => {
    setNotifyProximity(val);
    dispatch(savePrivacySettings({ notifyProximity: val }));
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: () => dispatch(logout()) },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This cannot be undone. All your data will be permanently deleted.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAccount();
            } catch (_) {
              // Ignore server errors — clear local state anyway
            }
            dispatch(logout());
          },
        },
      ]
    );
  };

  const handleChangePassword = () => {
    let oldPwd = "";
    let newPwd = "";
    let confirmPwd = "";

    Alert.alert(
      "Change Password",
      "Enter your current and new password.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Update",
          onPress: async () => {
            if (!oldPwd || !newPwd) {
              Alert.alert("Error", "Please fill in all fields.");
              return;
            }
            if (newPwd !== confirmPwd) {
              Alert.alert("Error", "New passwords do not match.");
              return;
            }
            try {
              await changePassword(oldPwd, newPwd);
              Alert.alert("Success", "Password updated successfully.");
            } catch (e) {
              Alert.alert("Error", e.message || "Failed to update password.");
            }
          },
        },
      ]
    );
  };

  const SHARING_MODES = [
    { key: "all_friends", label: "All Friends", icon: "👥" },
    { key: "specific", label: "Specific Friends", icon: "🎯" },
    { key: "ghost", label: "Ghost Mode", icon: "👻" },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Location */}
      <View style={styles.section}>
        <SectionHeader title="📍 Location" />
        <RowItem
          label="Share My Location"
          sublabel="Let friends see where you are"
          right={
            <Switch
              value={isSharing}
              onValueChange={handleToggleSharing}
              trackColor={{ false: "#d1d5db", true: "#38bdf8" }}
              thumbColor="white"
            />
          }
        />
      </View>

      {/* Privacy */}
      <View style={styles.section}>
        <SectionHeader title="🔒 Privacy" />
        <Text style={styles.modeLabel}>Visible to:</Text>
        {SHARING_MODES.map((m) => (
          <TouchableOpacity
            key={m.key}
            style={[styles.modeRow, sharingMode === m.key && styles.modeRowActive]}
            onPress={() => handleSharingModeChange(m.key)}
          >
            <Text style={styles.modeIcon}>{m.icon}</Text>
            <Text style={[styles.modeText, sharingMode === m.key && styles.modeTextActive]}>
              {m.label}
            </Text>
            {sharingMode === m.key && <Text style={styles.check}>✓</Text>}
          </TouchableOpacity>
        ))}
      </View>

      {/* Notifications */}
      <View style={styles.section}>
        <SectionHeader title="🔔 Notifications" />
        <RowItem
          label="Friend Requests"
          sublabel="Notify when someone adds you"
          right={
            <Switch
              value={notifyRequests}
              onValueChange={handleNotifyRequestsChange}
              trackColor={{ false: "#d1d5db", true: "#38bdf8" }}
              thumbColor="white"
            />
          }
        />
        <RowItem
          label="Proximity Alerts"
          sublabel="Notify when friends are nearby"
          right={
            <Switch
              value={notifyProximity}
              onValueChange={handleNotifyProximityChange}
              trackColor={{ false: "#d1d5db", true: "#38bdf8" }}
              thumbColor="white"
            />
          }
        />
      </View>

      {/* Account */}
      <View style={styles.section}>
        <SectionHeader title="👤 Account" />
        <TouchableOpacity style={styles.row} onPress={handleChangePassword}>
          <Text style={styles.rowLabel}>Change Password</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.row}>
          <Text style={styles.rowLabel}>Privacy Policy</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.row}>
          <Text style={styles.rowLabel}>Terms of Service</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* App Info */}
      <View style={styles.section}>
        <SectionHeader title="ℹ️ App Info" />
        <RowItem label="Version" right={<Text style={styles.dimText}>1.0.0</Text>} />
        <RowItem label="Build" right={<Text style={styles.dimText}>2025.01</Text>} />
      </View>

      {/* Danger zone */}
      <View style={styles.dangerSection}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount}>
          <Text style={styles.deleteText}>Delete Account</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  section: {
    backgroundColor: "white",
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#9ca3af",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f9fafb",
  },
  rowLeft: { flex: 1, marginRight: 12 },
  rowLabel: { fontSize: 16, color: "#1f2937" },
  rowSublabel: { fontSize: 12, color: "#9ca3af", marginTop: 2 },
  arrow: { fontSize: 22, color: "#d1d5db" },
  dimText: { fontSize: 14, color: "#9ca3af" },

  modeLabel: { fontSize: 13, color: "#6b7280", marginBottom: 8 },
  modeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 4,
    backgroundColor: "#f9fafb",
  },
  modeRowActive: { backgroundColor: "#e0f2fe" },
  modeIcon: { fontSize: 18, marginRight: 10 },
  modeText: { flex: 1, fontSize: 15, color: "#374151" },
  modeTextActive: { color: "#0284c7", fontWeight: "600" },
  check: { color: "#0284c7", fontWeight: "700", fontSize: 16 },

  dangerSection: { marginHorizontal: 16, marginTop: 24, gap: 12 },
  logoutBtn: {
    backgroundColor: "#1f2937",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
  },
  logoutText: { color: "white", fontWeight: "700", fontSize: 16 },
  deleteBtn: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  deleteText: { color: "#ef4444", fontWeight: "700", fontSize: 16 },
});
