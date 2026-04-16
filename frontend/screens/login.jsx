import React, { useState } from "react";
import {
  View, Image, Text, TextInput, TouchableOpacity,
  StyleSheet, Dimensions, ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import useAuth from "../hooks/useAuth";

const { height, width } = Dimensions.get("window");

export default function Login() {
  const navigation = useNavigation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, error, loading } = useAuth();

  const handleLogin = async () => {
    await login(email, password);
    // Navigation handled automatically by App.js auth state
  };

  return (
    <View style={styles.container}>
      <Image style={styles.bg} source={require("../assets/images/background.png")} />
      <View style={styles.lights}>
        <Image style={styles.lightL} source={require("../assets/images/light.png")} />
        <Image style={styles.lightS} source={require("../assets/images/light.png")} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.hint}>test@example.com / 123456</Text>

        <View style={styles.form}>
          <View style={styles.inputWrap}>
            <TextInput
              placeholder="Email"
              placeholderTextColor="gray"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>
          <View style={[styles.inputWrap, { marginBottom: 6 }]}>
            <TextInput
              placeholder="Password"
              placeholderTextColor="gray"
              secureTextEntry
              style={styles.input}
              value={password}
              onChangeText={setPassword}
            />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.btn, loading && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Login</Text>}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate("signup")}>
              <Text style={styles.link}> Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  bg: { position: "absolute", height, width },
  lights: { flexDirection: "row", justifyContent: "space-around", width: "100%", position: "absolute" },
  lightL: { height: 225, width: 90 },
  lightS: { height: 160, width: 60 },
  content: { flex: 1, justifyContent: "space-around", paddingTop: 160, paddingBottom: 40 },
  title: { color: "white", fontWeight: "bold", fontSize: 42, textAlign: "center", letterSpacing: 1 },
  hint: { color: "rgba(255,255,255,0.6)", fontSize: 13, textAlign: "center", marginTop: -10 },
  form: { alignItems: "center", marginHorizontal: 16, gap: 14 },
  inputWrap: { backgroundColor: "rgba(0,0,0,0.05)", padding: 20, borderRadius: 20, width: "100%" },
  input: { fontSize: 16 },
  btn: {
    width: "100%", backgroundColor: "#38bdf8", padding: 12,
    borderRadius: 20, height: 60, justifyContent: "center", alignItems: "center",
  },
  btnText: { fontSize: 20, fontWeight: "bold", color: "white" },
  footer: { flexDirection: "row", justifyContent: "center" },
  footerText: { color: "rgba(255,255,255,0.7)" },
  link: { color: "#7dd3fc", fontWeight: "600" },
  errorText: { color: "#fca5a5", textAlign: "center" },
});
