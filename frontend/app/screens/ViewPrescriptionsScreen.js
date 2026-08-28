import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { BASE_URL } from "../_constants/api";

export default function ViewPrescriptionsScreen() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        Alert.alert("Authentication required", "Please log in again.");
        setLoading(false);
        return;
      }

      const response = await axios.get(`${BASE_URL}/get_prescriptions`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setPrescriptions(response.data.prescriptions);
      } else {
        Alert.alert("Info", response.data.message || "No prescriptions found.");
        setPrescriptions([]);
      }
    } catch (error) {
      console.error("❌ Fetch Prescriptions Error:", error.response?.data || error.message);
      const status = error.response?.status;
      if (status === 401) {
        Alert.alert("Unauthorized", "Session expired. Please log in again.");
      } else {
        Alert.alert("Error", error.response?.data?.error || "Unable to fetch prescriptions.");
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPrescriptions();
    setRefreshing(false);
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
      <Text style={styles.title}>Prescriptions</Text>

      {prescriptions.length === 0 ? (
        <Text style={styles.noData}>No prescriptions found.</Text>
      ) : (
        <FlatList
          data={prescriptions}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.medicine}>💊 Medicine: {item.medicine_name}</Text>
              <Text>🧾 Dosage: {item.dosage}</Text>
              {item.notes ? <Text>📝 Notes: {item.notes}</Text> : null}
              <Text>👨‍⚕️ Doctor ID: {item.doctor_id}</Text>
              <Text>👤 Patient ID: {item.patient_id}</Text>
              <Text>📅 Date: {item.date || "N/A"}</Text>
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
    backgroundColor: "#E8F0FE",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
  },
  medicine: { fontSize: 18, fontWeight: "bold", color: "#222" },
  noData: { textAlign: "center", marginTop: 20, fontSize: 16, color: "#666" },
});
