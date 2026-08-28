// app/screens/ViewHealthDataScreen.js
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { BASE_URL } from "../_constants/api";

export default function ViewHealthDataScreen({ route, navigation }) {
  const routeUserId = route?.params?.userId; // may be undefined
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHealthData();
    // optional: re-fetch when screen regained focus
    const unsubscribe = navigation.addListener("focus", fetchHealthData);
    return unsubscribe;
  }, []);

  const fetchHealthData = async () => {
    setLoading(true);
    try {
      // Prefer route param (when coming from another screen), otherwise fall back to stored user_id
      let userId = routeUserId;
      if (!userId) {
        userId = await AsyncStorage.getItem("user_id");
      }

      const token = await AsyncStorage.getItem("token");
      console.log("📦 Fetching health data for user:", userId, "token:", !!token);

      if (!token) {
        Alert.alert("Authentication required", "Please log in to view your health data.");
        setLoading(false);
        return;
      }

      if (!userId) {
        Alert.alert("User ID missing", "User ID not found. Please login again.");
        setLoading(false);
        return;
      }

      const res = await axios.get(`${BASE_URL}/get_health_data/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // backend returns { success: true, records: [...] } or success false
      if (res.data && res.data.success) {
        setRecords(res.data.records || []);
      } else {
        // show message returned by backend (404 or other)
        const msg = res.data?.message || "No records found";
        Alert.alert("Info", msg);
        setRecords(res.data?.records || []);
      }
    } catch (err) {
      console.error("❌ Fetch Health Data Error:", err.response?.data || err.message);
      // handle common statuses
      const status = err.response?.status;
      if (status === 401) {
        Alert.alert("Unauthorized", "Session expired. Please log in again.");
      } else {
        Alert.alert("Error", err.response?.data?.error || "Failed to fetch health data");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Health Records</Text>

      {records.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 20 }}>No records found.</Text>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text>🩸 BP: {item.blood_pressure}</Text>
              <Text>🍬 Sugar: {item.sugar_level} mg/dL</Text>
              <Text>💓 Heart Rate: {item.heart_rate} bpm</Text>
              <Text style={{ marginTop: 6, color: "#666" }}>📅 {item.timestamp}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 15, textAlign: "center" },
  card: {
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
    padding: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
});
