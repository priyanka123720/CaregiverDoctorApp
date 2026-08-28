import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Button, ScrollView, StyleSheet, Text, View } from "react-native";

export default function DoctorDashboard({ navigation }) {
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const loadUserId = async () => {
      const storedId = await AsyncStorage.getItem("user_id");
      setUserId(storedId);
    };
    loadUserId();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user_id");
    await AsyncStorage.removeItem("role");
    navigation.replace("Login");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Doctor Dashboard</Text>

      <View style={styles.buttonContainer}>
        <Button
          title="View All Patients"
          onPress={() => navigation.navigate("ViewAllPatients")}
          color="#4B9CD3"
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="View Appointments"
          onPress={() => navigation.navigate("DoctorAppointments")}
          color="#4B9CD3"
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Add Prescription"
          onPress={() => navigation.navigate("DoctorAddPrescription", { userId })}
          color="#4B9CD3"
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="View Prescriptions"
          onPress={() => navigation.navigate("ViewPrescriptions")}
          color="#4B9CD3"
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="View SOS Alerts"
          color="red"
          onPress={() => navigation.navigate("SOS")}
        />
      </View>

      {/* LOGOUT */}
      <View style={styles.buttonContainer}>
        <Button title="Logout" color="red" onPress={handleLogout} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#333",
  },
  buttonContainer: { marginVertical: 8 },
});
