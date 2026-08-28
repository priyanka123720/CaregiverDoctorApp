import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import { BASE_URL } from "../_constants/api";

export default function DoctorAddPrescriptionScreen() {
  const [patientId, setPatientId] = useState("");
  const [medicineName, setMedicineName] = useState("");
  const [dosage, setDosage] = useState("");
  const [notes, setNotes] = useState("");

  const handleAddPrescription = async () => {
    if (!patientId || !medicineName || !dosage) {
      Alert.alert("Error", "All required fields must be filled!");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        Alert.alert("Error", "Please log in again.");
        return;
      }

      const payload = {
        patient_id: patientId,
        medicine_name: medicineName,
        dosage,
        notes,
      };

      const res = await axios.post(`${BASE_URL}/add_prescription`, payload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.data.success) {
        Alert.alert("Success", res.data.message);
        setPatientId("");
        setMedicineName("");
        setDosage("");
        setNotes("");
      } else {
        Alert.alert("Error", res.data.message || "Failed to add prescription.");
      }
    } catch (error) {
      console.error("❌ Prescription error:", error.response?.data || error.message);
      Alert.alert("Error", "Failed to add prescription. Please try again.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Prescription</Text>

      <TextInput
        placeholder="Patient ID"
        style={styles.input}
        value={patientId}
        onChangeText={setPatientId}
        keyboardType="numeric"
      />

      <TextInput
        placeholder="Medicine Name"
        style={styles.input}
        value={medicineName}
        onChangeText={setMedicineName}
      />

      <TextInput
        placeholder="Dosage (e.g., 1 tablet twice daily)"
        style={styles.input}
        value={dosage}
        onChangeText={setDosage}
      />

      <TextInput
        placeholder="Notes (optional)"
        style={styles.input}
        value={notes}
        onChangeText={setNotes}
      />

      <Button
        title="Add Prescription"
        onPress={handleAddPrescription}
        color="#4B9CD3"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginVertical: 5,
    borderRadius: 5,
  },
});
