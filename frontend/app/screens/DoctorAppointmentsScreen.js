import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BASE_URL } from "../_constants/api";

export default function DoctorAppointmentsScreen({ navigation }) {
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
        Alert.alert("Authentication required", "Please log in again.");
        setLoading(false);
        return;
      }

      const response = await axios.get(`${BASE_URL}/get_doctor_appointments`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setAppointments(response.data.appointments);
      } else {
        Alert.alert("Info", response.data.message || "No appointments found.");
        setAppointments([]);
      }
    } catch (error) {
      console.error("❌ Fetch Appointments Error:", error.response?.data || error.message);
      const status = error.response?.status;
      if (status === 401) {
        Alert.alert("Unauthorized", "Session expired. Please log in again.");
      } else {
        Alert.alert("Error", error.response?.data?.error || "Failed to load appointments.");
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
        <Text style={styles.noData}>No appointments yet.</Text>
      ) : (
        <FlatList
          data={appointments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.field}>👤 Patient ID: {item.patient_id}</Text>
              <Text style={styles.field}>🩺 Doctor: {item.doctor_name}</Text>
              <Text style={styles.field}>📅 Date: {item.appointment_date}</Text>
              <Text style={styles.field}>📋 Status: {item.status || "Pending"}</Text>

              <View style={styles.buttonContainer}>
                <Button
                  title="Add Prescription"
                  color="#4B9CD3"
                  onPress={() =>
                    navigation.navigate("DoctorAddPrescription", {
                      userId: item.patient_id,
                    })
                  }
                />
              </View>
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
  },
  noData: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
    color: "#666",
  },
  card: {
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
    padding: 15,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  field: { fontSize: 16, marginBottom: 4 },
  buttonContainer: { marginTop: 10 },
});
