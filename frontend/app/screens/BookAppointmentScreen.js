import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Picker } from "@react-native-picker/picker"; // Correct import

import { BASE_URL } from "../_constants/api";

export default function BookAppointmentScreen() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");

  // =====================================
  // ✅ Fetch doctor list from backend
  // =====================================
  const fetchDoctors = async () => {
  try {
    const token = await AsyncStorage.getItem("token");
    
    console.log("📡 Calling /get_doctors ...");
    console.log("📌 TOKEN:", token);
    console.log("🔗 URL:", `${BASE_URL}/get_doctors`);

    const response = await axios.get(`${BASE_URL}/get_doctors`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log("🌐 Response:", response.data);

    if (response.data.success) {
      setDoctors(response.data.doctors);
    } else {
      setDoctors([]);
    }
  } catch (err) {
    console.error("❌ Error fetching doctors:", err.response?.data || err);
  }
};



  // 👉 **CALL fetchDoctors when screen loads**
  useEffect(() => {
    fetchDoctors();
  }, []);

  // =====================================
  // ✅ Book Appointment API
  // =====================================
  const handleBookAppointment = async () => {
    if (!selectedDoctorId || !appointmentDate) {
      Alert.alert("Error", "All fields are required!");
      return;
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(appointmentDate)) {
      Alert.alert("Invalid Date", "Use YYYY-MM-DD format");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");

      const payload = {
        doctor_id: selectedDoctorId,
        appointment_date: appointmentDate,
      };

      console.log("📅 Booking appointment:", payload);

      const res = await axios.post(`${BASE_URL}/book_appointment`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      Alert.alert("Success", "Appointment booked successfully!");

      // reset fields
      setSelectedDoctorId("");
      setAppointmentDate("");
    } catch (err) {
      console.error("❌ Booking Error:", err.response?.data || err);

      Alert.alert(
        "Error",
        err.response?.data?.error || "Could not book appointment."
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Book Appointment</Text>

      <Text style={styles.label}>Select Doctor</Text>

      {/* Doctor dropdown */}
      <Picker
        selectedValue={selectedDoctorId}
        style={styles.picker}
        onValueChange={(itemValue) => setSelectedDoctorId(itemValue)}
      >
        <Picker.Item label="-- Select Doctor --" value="" />
        {doctors.map((doc) => (
          <Picker.Item key={doc.id} label={doc.name} value={doc.id} />
        ))}
      </Picker>

      <TextInput
        placeholder="Appointment Date (YYYY-MM-DD)"
        style={styles.input}
        value={appointmentDate}
        onChangeText={setAppointmentDate}
      />

      <Button
        title="Book Appointment"
        onPress={handleBookAppointment}
        color="#4B9CD3"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
    color: "#333",
  },

  label: {
    marginTop: 10,
    marginBottom: 5,
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },

  picker: {
    borderWidth: 1,
    borderColor: "#4B9CD3",
    backgroundColor: "#E8F4FF",
    borderRadius: 8,
    marginBottom: 15,
  },

  input: {
    borderWidth: 1,
    borderColor: "#4B9CD3",
    backgroundColor: "#E8F4FF",
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 15,
  },
});
