import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { BASE_URL } from "../_constants/api";

export default function ViewRemindersScreen({ route, navigation }) {
  const routeUserId = route?.params?.userId;
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReminders();
    const unsubscribe = navigation.addListener("focus", fetchReminders);
    return unsubscribe;
  }, []);

  const fetchReminders = async () => {
    setLoading(true);
    try {
      let userId = routeUserId;
      if (!userId) userId = await AsyncStorage.getItem("user_id");
      const token = await AsyncStorage.getItem("token");

      console.log("💊 Fetching reminders for:", userId);

      if (!token) {
        Alert.alert("Authentication required", "Please log in first.");
        setLoading(false);
        return;
      }

      if (!userId) {
        Alert.alert("Error", "User ID not found. Please log in again.");
        setLoading(false);
        return;
      }

      const res = await axios.get(`${BASE_URL}/get_reminders/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setReminders(res.data.reminders);
      } else {
        Alert.alert("Info", res.data.message || "No reminders found.");
        setReminders([]);
      }
    } catch (err) {
      console.error("❌ Fetch Reminders Error:", err.response?.data || err.message);
      const status = err.response?.status;
      if (status === 401) {
        Alert.alert("Unauthorized", "Session expired. Please log in again.");
      } else {
        Alert.alert("Error", err.response?.data?.error || "Failed to load reminders.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Medication Reminders</Text>

      {reminders.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 20 }}>No reminders set.</Text>
      ) : (
        <FlatList
          data={reminders}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text>💊 Medicine: {item.medicine_name}</Text>
              <Text>💧 Dosage: {item.dosage}</Text>
              <Text>🕒 Time: {item.time}</Text>
              <Text>Status: {item.status}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 15 },
  card: {
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
    padding: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
});
