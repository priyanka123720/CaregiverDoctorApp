import axios from "axios";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { BASE_URL } from "../_constants/api";

export default function SignupScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient"); // default role

  const handleSignup = async () => {
    console.log("👉 Using API:", BASE_URL);
console.log("📡 Final request URL:", `${BASE_URL}/signup`);

    if (!name || !email || !password || !role) {
      Alert.alert("Error", "All fields are required!");
      return;
    }

    try {
      console.log("📤 Sending signup:", { name, email, password, role });

      const response = await axios.post(`${BASE_URL}/signup`, {
        name,
        email,
        password,
        role,
      });

      console.log("✅ Signup Success:", response.data);
      Alert.alert("Success", "Account created successfully!");
      navigation.navigate("Login");
    } catch (error) {
      console.error("❌ Signup Error:", error.response?.data || error.message);
      Alert.alert(
        "Error",
        error.response?.data?.error || "Signup failed. Please try again."
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Your Account</Text>

      <TextInput
        placeholder="Full Name"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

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

      <Text style={styles.label}>Select Role</Text>

      <View style={styles.roleContainer}>
        {
          ["patient", "doctor"].map((item) => (

          <TouchableOpacity
            key={item}
            style={[
              styles.roleButton,
              role === item && styles.selectedRoleButton,
            ]}
            onPress={() => setRole(item)}
          >
            <Text
              style={[
                styles.roleText,
                role === item && styles.selectedRoleText,
              ]}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.signupButton} onPress={handleSignup}>
        <Text style={styles.signupText}>Sign Up</Text>
      </TouchableOpacity>

      <Text style={styles.link} onPress={() => navigation.navigate("Login")}>
        Already have an account? Login
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#4B9CD3",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginVertical: 8,
    borderRadius: 8,
    fontSize: 16,
  },
  label: {
    fontSize: 18,
    fontWeight: "600",
    marginVertical: 10,
    textAlign: "center",
  },
  roleContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  roleButton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: "#4B9CD3",
    borderRadius: 8,
  },
  selectedRoleButton: {
    backgroundColor: "#4B9CD3",
  },
  roleText: {
    color: "#4B9CD3",
    fontWeight: "600",
  },
  selectedRoleText: {
    color: "white",
  },
  signupButton: {
    backgroundColor: "#4B9CD3",
    padding: 12,
    borderRadius: 8,
  },
  signupText: {
    color: "white",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },
  link: {
    color: "#007BFF",
    textAlign: "center",
    marginTop: 20,
    textDecorationLine: "underline",
  },
});
