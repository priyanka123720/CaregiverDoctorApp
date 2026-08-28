import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { BASE_URL } from "../_constants/api";

export default function ViewAppointmentsScreen({ navigation }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
    const unsubscribe = navigation.addListener("focus", fetchAppointments);
    return unsubscribe;
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        Alert.alert("Authentication required", "Please log in first.");
        setLoading(false);
        return;
      }

      const res = await axios.get(`${BASE_URL}/get_appointments`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setAppointments(res.data.appointments);
      } else {
        Alert.alert("Info", res.data.message || "No appointments found.");
        setAppointments([]);
      }
    } catch (err) {
      console.error("❌ Fetch Appointments Error:", err.response?.data || err.message);
      const status = err.response?.status;
      if (status === 401) {
        Alert.alert("Unauthorized", "Session expired. Please log in again.");
      } else {
        Alert.alert("Error", err.response?.data?.error || "Failed to load appointments.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <ActivityIndicator
        size="large"
        color="#4B9CD3"
        style={{ flex: 1, justifyContent: "center", marginTop: 40 }}
      />
    );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Appointments</Text>
      {appointments.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 20 }}>
          No appointments yet.
        </Text>
      ) : (
        <FlatList
          data={appointments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text>👤 Patient ID: {item.patient_id}</Text>
              <Text>👨‍⚕️ Doctor: {item.doctor_name}</Text>
              <Text>📅 Date: {item.appointment_date}</Text>
              <Text>🩺 Status: {item.status}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
    color: "#333",
  },
  card: {
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
    padding: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
});
