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

export default function AddHealthDataScreen() {
  const [bloodPressure, setBloodPressure] = useState("");
  const [sugarLevel, setSugarLevel] = useState("");
  const [heartRate, setHeartRate] = useState("");

  const handleAddHealthData = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      console.log("🪪 Using Token:", token);

      if (!token) {
        Alert.alert("Error", "You must log in first!");
        return;
      }

      if (!bloodPressure || !sugarLevel || !heartRate) {
        Alert.alert("Error", "All fields are required!");
        return;
      }

      const payload = {
        blood_pressure: bloodPressure,
        sugar_level: sugarLevel,
        heart_rate: heartRate,
      };

      console.log("📤 Sending Payload:", payload);

      const response = await axios.post(
        `${BASE_URL}/add_health_data`,
        JSON.stringify(payload), // ✅ stringify to ensure valid JSON
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Add Health Data Response:", response.data);
      Alert.alert("Success", "Health data added successfully!");

      // Clear input fields
      setBloodPressure("");
      setSugarLevel("");
      setHeartRate("");
    } catch (error) {
      console.error("❌ Add Health Data Error:", error.response?.data || error.message);
      Alert.alert(
        "Error",
        error.response?.data?.error ||
          "Failed to add health data. Please try again."
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Health Data</Text>

      <TextInput
        placeholder="Blood Pressure (e.g. 120/80)"
        style={styles.input}
        value={bloodPressure}
        onChangeText={setBloodPressure}
      />

      <TextInput
        placeholder="Sugar Level (mg/dL)"
        style={styles.input}
        value={sugarLevel}
        onChangeText={setSugarLevel}
        keyboardType="numeric"
      />

      <TextInput
        placeholder="Heart Rate (BPM)"
        style={styles.input}
        value={heartRate}
        onChangeText={setHeartRate}
        keyboardType="numeric"
      />

      <Button title="Add Data" color="#4B9CD3" onPress={handleAddHealthData} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: {
    fontSize: 22,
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
});
