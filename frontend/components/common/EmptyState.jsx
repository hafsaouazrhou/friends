/**
 * @file EmptyState.jsx
 * @description Reusable empty state component with icon, title, subtitle and optional action.
 */

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

/**
 * @param {object} props
 * @param {string} props.icon - Emoji icon to display
 * @param {string} props.title - Main heading
 * @param {string} props.subtitle - Supporting text
 * @param {string} [props.actionLabel] - Button label (optional)
 * @param {function} [props.onAction] - Button handler (optional)
 */
const EmptyState = ({ icon = "🔍", title, subtitle, actionLabel, onAction }) => (
  <View style={styles.container}>
    <Text style={styles.icon}>{icon}</Text>
    <Text style={styles.title}>{title}</Text>
    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    {actionLabel && onAction ? (
      <TouchableOpacity style={styles.button} onPress={onAction}>
        <Text style={styles.buttonText}>{actionLabel}</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  icon: { fontSize: 56, marginBottom: 16 },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1f2937",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    backgroundColor: "#38bdf8",
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 24,
  },
  buttonText: { color: "white", fontWeight: "700", fontSize: 15 },
});

export default EmptyState;
