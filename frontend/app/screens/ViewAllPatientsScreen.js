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

export default function ViewAllPatientsScreen() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (!token) {
          Alert.alert("Error", "You must log in first!");
          return;
        }

        console.log("📡 Fetching patients...");
        console.log("🔗 URL:", `${BASE_URL}/get_users_by_role/patient`);

        const response = await axios.get(
          `${BASE_URL}/get_users_by_role/patient`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        console.log("📩 Response:", response.data);

        if (response.data.success) {
          setPatients(response.data.users);
        } else {
          Alert.alert("Error", response.data.message || "Failed to fetch patients.");
        }
      } catch (error) {
        console.error("❌ Fetch Patients Error:", error.response?.data || error.message);
        Alert.alert("Error", "Unable to fetch patient list.");
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" color="#4B9CD3" style={{ flex: 1 }} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>All Patients</Text>
      <FlatList
        data={patients}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text>Email: {item.email}</Text>
          </View>
        )}
        ListEmptyComponent={<Text>No patients found.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 10 },
  card: {
    backgroundColor: "#E8F0FE",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 2,
  },
  name: { fontSize: 18, fontWeight: "bold" },
});
