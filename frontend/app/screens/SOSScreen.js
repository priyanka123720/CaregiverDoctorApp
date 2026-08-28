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
  Button,
} from "react-native";

// 🔔 Import Notifications
import * as Notifications from "expo-notifications";

import { BASE_URL } from "../_constants/api";

export default function SOSScreen() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔥 LOCAL EMERGENCY NOTIFICATION
  const triggerLocalAlert = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🚨 EMERGENCY ALERT",
        body: "Your SOS alert has been sent successfully!",
        sound: true,
      },
      trigger: null, // show immediately
    });
  };

  // Send SOS to backend
  const sendSOS = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        Alert.alert("Authentication required", "Please log in again.");
        return;
      }

      const response = await axios.post(
        `${BASE_URL}/send_sos`,
        { message: "🚨 Emergency! Patient needs urgent help." },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        Alert.alert("Success", response.data.message);

        // 🔔 Trigger phone notification
        await triggerLocalAlert();

        fetchAlerts();
      } else {
        Alert.alert("Error", response.data.message || "Failed to send SOS.");
      }
    } catch (error) {
      console.error("❌ SOS Error:", error.response?.data || error.message);
      Alert.alert(
        "Error",
        error.response?.data?.error || "Failed to send SOS alert."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch all SOS alerts from backend
  const fetchAlerts = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      if (!token) return;

      const response = await axios.get(`${BASE_URL}/get_sos_alerts`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setAlerts(response.data.alerts);
      } else {
        setAlerts([]);
      }
    } catch (error) {
      console.error("❌ Fetch SOS Error:", error.response?.data || error.message);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SOS Alerts</Text>

      <Button title="🚨 Send SOS Alert" color="red" onPress={sendSOS} />

      {loading && (
        <ActivityIndicator
          size="large"
          color="#4B9CD3"
          style={{ marginTop: 10 }}
        />
      )}

      <FlatList
        data={alerts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.alertText}>{item.message}</Text>
            <Text style={styles.time}>⏰ {item.timestamp}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={{ marginTop: 20 }}>No SOS alerts yet.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#FFEAEA",
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  alertText: { color: "#B00020", fontWeight: "bold", fontSize: 16 },
  time: { fontSize: 14, color: "#555", marginTop: 5 },
});
