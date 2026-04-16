/**
 * @file home.jsx
 * @description Landing screen before login. Shows app branding and Start button.
 */

import React from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function Home({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <View style={styles.logoWrapper}>
          <Image
            source={require("../assets/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>GeoApp</Text>
        <Text style={styles.subtitle}>
          Share your location and stay connected{"\n"}with the people you care about.
        </Text>

        <View style={styles.featureRow}>
          {["📍 Real-time location", "👥 Friend groups", "🔒 Private sharing"].map((f) => (
            <View key={f} style={styles.featureChip}>
              <Text style={styles.featureText}>{f}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("login")}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("signup")}>
          <Text style={styles.signupLink}>
            Don't have an account? <Text style={styles.signupLinkBold}>Sign up</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a" },
  inner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  logoWrapper: {
    width: 100,
    height: 100,
    borderRadius: 28,
    backgroundColor: "rgba(56,189,248,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  logo: { width: 64, height: 64 },
  title: {
    fontSize: 42,
    fontWeight: "800",
    color: "white",
    letterSpacing: 1,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: "#94a3b8",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
  },
  featureRow: { gap: 8, marginBottom: 48, alignItems: "center" },
  featureChip: {
    backgroundColor: "rgba(255,255,255,0.07)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  featureText: { color: "#cbd5e1", fontSize: 14 },
  button: {
    width: width - 56,
    backgroundColor: "#38bdf8",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 16,
  },
  buttonText: { color: "white", fontSize: 17, fontWeight: "700" },
  signupLink: { color: "#64748b", fontSize: 14 },
  signupLinkBold: { color: "#38bdf8", fontWeight: "700" },
});
