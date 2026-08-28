// 🔔 NOTIFICATION IMPORTS
import * as Notifications from "expo-notifications";
import { useEffect } from "react";

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Screens
import AddHealthDataScreen from "./app/screens/AddHealthDataScreen";
import AddReminderScreen from "./app/screens/AddReminderScreen";
import BookAppointmentScreen from "./app/screens/BookAppointmentScreen";
import DashboardScreen from "./app/screens/DashboardScreen";
import DoctorAddPrescriptionScreen from "./app/screens/DoctorAddPrescriptionScreen";
import DoctorAppointmentsScreen from "./app/screens/DoctorAppointmentsScreen";
import DoctorDashboard from "./app/screens/DoctorDashboard";
import LoginScreen from "./app/screens/LoginScreen";
import MedicationReminderScreen from "./app/screens/MedicationReminderScreen";
import ReportsScreen from "./app/screens/ReportsScreen"; 
import SignupScreen from "./app/screens/SignupScreen";
import SOSScreen from "./app/screens/SOSScreen";
import ViewAllPatientsScreen from "./app/screens/ViewAllPatientsScreen";
import ViewAppointmentsScreen from "./app/screens/ViewAppointmentsScreen";
import ViewHealthDataScreen from "./app/screens/ViewHealthDataScreen";
import ViewPrescriptionsScreen from "./app/screens/ViewPrescriptionsScreen";
import ViewRemindersScreen from "./app/screens/ViewRemindersScreen";

const Stack = createNativeStackNavigator();

// 🔔 Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  // 🔔 Ask for notification permissions
  useEffect(() => {
    const register = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== "granted") {
        alert("Permission required to show emergency alerts!");
      }
    };
    register();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerStyle: { backgroundColor: "#4B9CD3" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "bold" },
        }}
      >
        {/* Authentication */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />

        {/* Dashboards */}
        <Stack.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{ title: "Patient Dashboard" }}
        />
        <Stack.Screen
          name="DoctorDashboard"
          component={DoctorDashboard}
          options={{ title: "Doctor Dashboard" }}
        />

        {/* Health Data */}
        <Stack.Screen
          name="AddHealthData"
          component={AddHealthDataScreen}
          options={{ title: "Add Health Data" }}
        />
        <Stack.Screen
          name="ViewHealthData"
          component={ViewHealthDataScreen}
          options={{ title: "View Health Data" }}
        />

        {/* Appointments */}
        <Stack.Screen
          name="BookAppointment"
          component={BookAppointmentScreen}
          options={{ title: "Book Appointment" }}
        />
        <Stack.Screen
          name="ViewAppointments"
          component={ViewAppointmentsScreen}
          options={{ title: "View Appointments" }}
        />
        <Stack.Screen
          name="DoctorAppointments"
          component={DoctorAppointmentsScreen}
          options={{ title: "Doctor Appointments" }}
        />

        {/* Prescriptions */}
        <Stack.Screen
          name="DoctorAddPrescription"
          component={DoctorAddPrescriptionScreen}
          options={{ title: "Add Prescription" }}
        />
        <Stack.Screen
          name="ViewPrescriptions"
          component={ViewPrescriptionsScreen}
          options={{ title: "Prescriptions" }}
        />

        {/* Patients */}
        <Stack.Screen
          name="ViewAllPatients"
          component={ViewAllPatientsScreen}
          options={{ title: "All Patients" }}
        />

        {/* Reminders */}
        <Stack.Screen
          name="MedicationReminders"
          component={MedicationReminderScreen}
          options={{ title: "Medication Reminders" }}
        />
        <Stack.Screen
          name="AddReminder"
          component={AddReminderScreen}
          options={{ title: "Add Reminder" }}
        />
        <Stack.Screen
          name="ViewReminders"
          component={ViewRemindersScreen}
          options={{ title: "View Reminders" }}
        />

        {/* SOS */}
        <Stack.Screen
          name="SOS"
          component={SOSScreen}
          options={{ title: "Emergency SOS" }}
        />

        {/* Reports */}
        <Stack.Screen
          name="Reports"
          component={ReportsScreen}
          options={{ title: "Health Reports" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
