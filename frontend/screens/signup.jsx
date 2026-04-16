import React, { useState } from "react";
import {
  View, Image, Text, TextInput, TouchableOpacity,
  StyleSheet, Dimensions, ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import * as authApi from '../services/api/endpoints/auth';
import { useDispatch } from "react-redux";
import { loginStart, loginSuccess, loginFailure } from "../redux/auth_slice";

const { height, width } = Dimensions.get("window");

export default function SignUp() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignUp = async () => {
    if (!name || !email || !password) {
      setError("Please fill in all fields");
      return;
    }
    setLoading(true);
    setError("");
    dispatch(loginStart());
    try {
      const { user } = await authApi.register(name, email, password);
      dispatch(loginSuccess({ user }));
    } catch (err) {
      setError(err.message || "Registration failed");
      dispatch(loginFailure(err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Image style={styles.backgroundImage} source={require("../assets/images/background.png")} />
      <View style={styles.lightsContainer}>
        <Image style={styles.lightLarge} source={require("../assets/images/light.png")} />
        <Image style={styles.lightSmall} source={require("../assets/images/light.png")} />
      </View>
      <View style={styles.contentContainer}>
        <View style={styles.titleContainer}>
          <Text style={styles.titleText}>Sign Up</Text>
        </View>
        <View style={styles.formContainer}>
          <View style={styles.inputWrapper}>
            <TextInput placeholder="Full Name" placeholderTextColor="gray"
              style={styles.input} value={name} onChangeText={setName} />
          </View>
          <View style={styles.inputWrapper}>
            <TextInput placeholder="Email" placeholderTextColor="gray"
              style={styles.input} value={email} onChangeText={setEmail}
              autoCapitalize="none" keyboardType="email-address" />
          </View>
          <View style={[styles.inputWrapper, { marginBottom: 12 }]}>
            <TextInput placeholder="Password" placeholderTextColor="gray"
              secureTextEntry style={styles.input} value={password} onChangeText={setPassword} />
          </View>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <TouchableOpacity
            style={[styles.button, loading && { backgroundColor: "#7dd3fc" }]}
            onPress={handleSignUp} disabled={loading}
          >
            {loading ? <ActivityIndicator color="white" /> : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>
          <View style={styles.footerContainer}>
            <Text>Already have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate("login")}>
              <Text style={styles.linkText}> Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  backgroundImage: { position: "absolute", height, width },
  lightsContainer: { flexDirection: "row", justifyContent: "space-around", width: "100%", position: "absolute" },
  lightLarge: { height: 225, width: 90 },
  lightSmall: { height: 160, width: 60 },
  contentContainer: { flex: 1, justifyContent: "space-around", paddingTop: 160, paddingBottom: 40 },
  titleContainer: { alignItems: "center" },
  titleText: { color: "white", fontWeight: "bold", letterSpacing: 1, fontSize: 48 },
  formContainer: { alignItems: "center", marginHorizontal: 16, gap: 10 },
  inputWrapper: { backgroundColor: "rgba(0,0,0,0.05)", padding: 20, borderRadius: 20, width: "100%" },
  input: { fontSize: 16 },
  button: {
    width: "100%", backgroundColor: "#38bdf8", padding: 12,
    borderRadius: 20, marginBottom: 12, height: 60, justifyContent: "center",
  },
  buttonText: { fontSize: 20, fontWeight: "bold", color: "white", textAlign: "center" },
  footerContainer: { flexDirection: "row", justifyContent: "center" },
  linkText: { color: "#0284c7" },
  errorText: { color: "#ef4444", marginBottom: 10, textAlign: "center" },
});
