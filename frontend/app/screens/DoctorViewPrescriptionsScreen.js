import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { BASE_URL } from "../_constants/api";

export default function DoctorViewPrescriptionsScreen() {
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
        Alert.alert("Error", error.response?.data?.error || "Failed to load prescriptions.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPrescriptions();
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
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <Text style={styles.title}>My Prescriptions</Text>

      {prescriptions.length === 0 ? (
        <Text style={styles.noData}>No prescriptions issued yet.</Text>
      ) : (
        <FlatList
          data={prescriptions}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.field}>👤 Patient ID: {item.patient_id}</Text>
              <Text style={styles.medicine}>💊 Medicine: {item.medicine_name}</Text>
              <Text style={styles.field}>🧾 Dosage: {item.dosage}</Text>
              {item.notes ? <Text style={styles.field}>📝 Notes: {item.notes}</Text> : null}

              <Text style={styles.date}>📅 {item.date_issued}</Text>

            </View>
          )}
        />
      )}
    </ScrollView>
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
    backgroundColor: "#E8F0FE",
    borderRadius: 10,
    padding: 15,
    marginVertical: 8,
    elevation: 2,
  },
  medicine: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  field: {
    fontSize: 16,
    color: "#444",
    marginBottom: 3,
  },
  date: {
    fontSize: 14,
    color: "#777",
    marginTop: 6,
    textAlign: "right",
  },
});
