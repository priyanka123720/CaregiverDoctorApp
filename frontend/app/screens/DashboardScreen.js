import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button, ScrollView, StyleSheet, Text, View } from "react-native";

export default function DashboardScreen({ route, navigation }) {
  const { userId, userEmail } = route.params || {};

  const handleLogout = async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user_id");
    await AsyncStorage.removeItem("role");
    navigation.replace("Login");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Welcome to Your Dashboard</Text>
      <Text style={styles.subtitle}>{userEmail}</Text>

      {/* Health Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Health Monitoring</Text>
        <Button
          title="Add Health Data"
          onPress={() => navigation.navigate("AddHealthData", { userId })}
          color="#4B9CD3"
        />
        <View style={styles.spacer} />
        <Button
          title="View Health Data"
          onPress={() => navigation.navigate("ViewHealthData", { userId })}
          color="#4B9CD3"
        />
      </View>

      {/* Appointment Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Appointments</Text>
        <Button
          title="Book Appointment"
          onPress={() => navigation.navigate("BookAppointment", { userId })}
          color="#4B9CD3"
        />
        <View style={styles.spacer} />
        <Button
          title="View Appointments"
          onPress={() => navigation.navigate("ViewAppointments", { userId })}
          color="#4B9CD3"
        />
      </View>

      {/* Reminders */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Medication Reminders</Text>
        <Button
          title="Add Reminder"
          onPress={() => navigation.navigate("AddReminder", { userId })}
          color="#4B9CD3"
        />
        <View style={styles.spacer} />
        <Button
          title="View Reminders"
          onPress={() => navigation.navigate("ViewReminders", { userId })}
          color="#4B9CD3"
        />
      </View>

      <View style={styles.section}>
        <Button
          title="View Prescriptions"
          onPress={() => navigation.navigate("ViewPrescriptions")}
          color="#4B9CD3"
        />
      </View>

      {/* LOGOUT */}
      <View style={styles.logoutContainer}>
        <Button title="Logout" color="red" onPress={handleLogout} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f9f9f9",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#4B9CD3",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    textAlign: "center",
    fontSize: 14,
    color: "#666",
    marginBottom: 25,
  },
  section: {
    marginBottom: 25,
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  spacer: { height: 10 },
  logoutContainer: { marginTop: 20 }
});
