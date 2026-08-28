import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useState } from "react";
import {
    Alert,
    Button,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { BASE_URL } from "../_constants/api";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter both email and password");
      return;
    }

    try {
      console.log("📩 Sending login request:", `${BASE_URL}/login`);
      const response = await axios.post(`${BASE_URL}/login`, {
        email,
        password,
      });

      console.log("✅ Login Response:", response.data);

      const { token, role, user_id } = response.data;

      if (!token) {
        Alert.alert("Error", "Login failed. Please try again.");
        return;
      }

      // ✅ Store token and user info
      await AsyncStorage.setItem("token", token);
      await AsyncStorage.setItem("role", role);
      await AsyncStorage.setItem("user_id", String(user_id));

      Alert.alert("Success", "Login successful!");

      // ✅ Navigate based on role
       if (role === "doctor") {
  navigation.navigate("DoctorDashboard");
} else {
  navigation.navigate("Dashboard"); // patient
}
    } catch (error) {
      console.error(
        "❌ Login Error:",
        error.response ? error.response.data : error.message
      );
      Alert.alert(
        "Error",
        error.response?.data?.error || "Invalid credentials. Please try again."
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
      />

      <Button title="Login"
  onPress={handleLogin}
  color="#4B9CD3"   // light blue
/>


      <Text
        onPress={() => navigation.navigate("Signup")}
        style={styles.link}
      >
        Don’t have an account? Sign Up
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginVertical: 5,
    borderRadius: 5,
  },
  link: { color: "blue", textAlign: "center", marginTop: 10 },
});
