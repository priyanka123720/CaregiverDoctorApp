import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  VictoryAxis,
  VictoryChart,
  VictoryLine,
  VictoryTheme,
} from "victory-native";
import { BASE_URL } from "../_constants/api";

export default function ReportsScreen() {
  const [healthData, setHealthData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);

  // -----------------------------
  // ✅ Load actual user_id
  // -----------------------------
  useEffect(() => {
    const loadUserId = async () => {
      const id = await AsyncStorage.getItem("user_id");
      setUserId(id);
    };
    loadUserId();
  }, []);

  useEffect(() => {
    if (userId) fetchHealthData();
  }, [userId]);

  const fetchHealthData = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await axios.get(
        `${BASE_URL}/get_health_data/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setHealthData(response.data.records);
      } else {
        Alert.alert("Error", "Unable to fetch health data");
      }
    } catch (error) {
      console.error("❌ Reports Error:", error.response?.data || error.message);
      Alert.alert("Error", "Failed to fetch reports");
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // ✅ Calculate averages
  // -----------------------------
  const parseVitals = () => {
    const bpValues = [];
    const sugarValues = [];
    const heartValues = [];

    healthData.forEach((d) => {
      const bp = d.blood_pressure
        ? parseInt(d.blood_pressure.split("/")[0])
        : null;
      if (bp) bpValues.push(bp);

      if (d.sugar_level) sugarValues.push(parseInt(d.sugar_level));
      if (d.heart_rate) heartValues.push(parseInt(d.heart_rate));
    });

    const avg = (arr) =>
      arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : "N/A";

    return {
      avgBP: avg(bpValues),
      avgSugar: avg(sugarValues),
      avgHeart: avg(heartValues),
    };
  };

  const { avgBP, avgSugar, avgHeart } = parseVitals();

  if (loading)
    return (
      <ActivityIndicator
        size="large"
        color="#4B9CD3"
        style={{ flex: 1, marginTop: 40 }}
      />
    );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>📊 Health Report Summary</Text>

      <View style={styles.card}>
        <Text style={styles.metric}>Avg Blood Pressure: {avgBP}</Text>
        <Text style={styles.metric}>Avg Sugar Level: {avgSugar}</Text>
        <Text style={styles.metric}>Avg Heart Rate: {avgHeart}</Text>
      </View>

      {healthData.length > 0 ? (
        <>
          {/* BP Chart */}
          <Text style={styles.chartTitle}>Blood Pressure Trends</Text>
          <VictoryChart theme={VictoryTheme.material}>
            <VictoryAxis
              label="Date"
              tickFormat={(t) => t}
              style={{ tickLabels: { fontSize: 10, angle: -30 } }}
            />
            <VictoryAxis dependentAxis label="BP" />
            <VictoryLine
              data={healthData.map((d) => ({
                x: d.timestamp ? d.timestamp.split(" ")[0] : "",
                y: parseInt(d.blood_pressure?.split("/")[0] || 0),
              }))}
              style={{ data: { stroke: "#4B9CD3", strokeWidth: 2 } }}
            />
          </VictoryChart>

          {/* Heart Rate Chart */}
          <Text style={styles.chartTitle}>Heart Rate Trends</Text>
          <VictoryChart theme={VictoryTheme.material}>
            <VictoryAxis label="Date" />
            <VictoryAxis dependentAxis label="HR" />
            <VictoryLine
              data={healthData.map((d) => ({
                x: d.timestamp ? d.timestamp.split(" ")[0] : "",
                y: parseInt(d.heart_rate || 0),
              }))}
              style={{ data: { stroke: "#E74C3C", strokeWidth: 2 } }}
            />
          </VictoryChart>
        </>
      ) : (
        <Text style={styles.noData}>No health data available for reports.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#fff" },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  card: {
    backgroundColor: "#E8F0FE",
    padding: 15,
    borderRadius: 10,
    marginBottom: 25,
  },
  metric: { fontSize: 16, fontWeight: "600", marginBottom: 5 },
  chartTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 10,
    textAlign: "center",
  },
  noData: { textAlign: "center", color: "#666", marginTop: 20 },
});
