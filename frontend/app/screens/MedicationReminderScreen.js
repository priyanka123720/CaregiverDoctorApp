import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { BASE_URL } from "../_constants/api";

export default function MedicationReminderScreen({ route }) {
  const { userId } = route.params;
  const [medicineName, setMedicineName] = useState("");
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("");
  const [reminders, setReminders] = useState([]);

  // --------------------------
  // ✅ Fetch Reminders (with token)
  // --------------------------
  const fetchReminders = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const res = await axios.get(`${BASE_URL}/get_reminders/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setReminders(res.data.reminders);
      }
    } catch (err) {
      console.error("❌ Fetch Reminder Error:", err.response?.data || err.message);
    }
  };

  // --------------------------
  // ✅ Add Reminder (with token)
  // --------------------------
  const addReminder = async () => {
    if (!medicineName || !dosage || !time) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");

      const res = await axios.post(
        `${BASE_URL}/add_reminder`,
        {
          medicine_name: medicineName,
          dosage,
          time,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      Alert.alert("Success", res.data.message);

      setMedicineName("");
      setDosage("");
      setTime("");

      fetchReminders();
    } catch (err) {
      console.error("❌ Add Reminder Error:", err.response?.data || err.message);
      Alert.alert("Error", "Failed to add reminder");
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Medication Reminders</Text>

      <TextInput
        style={styles.input}
        placeholder="Medicine Name"
        value={medicineName}
        onChangeText={setMedicineName}
      />

      <TextInput
        style={styles.input}
        placeholder="Dosage (e.g. 1 tablet)"
        value={dosage}
        onChangeText={setDosage}
      />

      <TextInput
        style={styles.input}
        placeholder="Time (e.g. 08:00 AM)"
        value={time}
        onChangeText={setTime}
      />

      <Button title="Add Reminder" onPress={addReminder} />

      <FlatList
        data={reminders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.text}>💊 {item.medicine_name}</Text>
            <Text style={styles.text}>⏰ {item.time}</Text>
            <Text style={styles.text}>💬 {item.dosage}</Text>
            <Text style={styles.text}>📌 Status: {item.status}</Text>
          </View>
        )}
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
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 10,
    padding: 10,
    borderRadius: 5,
  },
  card: {
    backgroundColor: "#f5f5f5",
    padding: 10,
    marginVertical: 5,
    borderRadius: 5,
  },
  text: { fontSize: 16 },
});
