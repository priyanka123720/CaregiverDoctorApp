import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import { BASE_URL } from "../_constants/api";

export default function AddReminderScreen({ navigation }) {
  const [medicineName, setMedicineName] = useState("");
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("");

  const handleAddReminder = async () => {
    if (!medicineName || !dosage || !time) {
      Alert.alert("Error", "All fields are required!");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        Alert.alert("Error", "You must be logged in first!");
        return;
      }

      const response = await axios.post(
        `${BASE_URL}/add_reminder`,
        {
          medicine_name: medicineName,
          dosage,
          time,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
        Alert.alert("Success", response.data.message);
        setMedicineName("");
        setDosage("");
        setTime("");
        navigation.navigate("ViewReminders");
      } else {
        Alert.alert("Error", response.data.message || "Failed to add reminder.");
      }
    } catch (error) {
      console.error("❌ Add Reminder Error:", error.response?.data || error.message);
      Alert.alert(
        "Error",
        error.response?.data?.error || "Failed to add reminder. Please try again."
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Medication Reminder</Text>

      <TextInput
        style={styles.input}
        placeholder="Medicine Name"
        value={medicineName}
        onChangeText={setMedicineName}
      />

      <TextInput
        style={styles.input}
        placeholder="Dosage (e.g., 1 tablet)"
        value={dosage}
        onChangeText={setDosage}
      />

      <TextInput
        style={styles.input}
        placeholder="Time (e.g., 08:00 AM)"
        value={time}
        onChangeText={setTime}
      />

      <Button title="Add Reminder" onPress={handleAddReminder} color="#4B9CD3" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
});
