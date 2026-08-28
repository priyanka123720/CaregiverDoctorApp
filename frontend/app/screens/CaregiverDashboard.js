import { Button, ScrollView, StyleSheet, Text, View } from "react-native";

export default function CaregiverDashboard({ navigation }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Caregiver Dashboard</Text>

      <View style={styles.buttonContainer}>
        <Button
          title="View Patient Health Data"
          onPress={() => navigation.navigate("ViewHealthData")}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="View Appointments"
          onPress={() => navigation.navigate("ViewAppointments")}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="View Prescriptions"
          onPress={() => navigation.navigate("ViewPrescriptions")}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="View SOS Alerts"
          color="red"
          onPress={() => navigation.navigate("SOS")}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Generate Reports"
          onPress={() => navigation.navigate("Reports")}
        />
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
