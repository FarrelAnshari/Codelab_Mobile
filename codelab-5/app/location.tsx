import { useState } from "react";
import { View, Text, Pressable, StyleSheet, Alert } from "react-native";
import * as Location from "expo-location";

export default function LocationScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);

  async function getLocation() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Izin Ditolak",
          "Aplikasi membutuhkan izin lokasi untuk mengambil koordinat perangkat."
        );
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
    } catch (error) {
      Alert.alert("Error", "Gagal mengambil lokasi perangkat.");
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}> Location / GPS </Text>

      <Pressable style={styles.button} onPress={getLocation}>
        <Text style={styles.buttonText}>Ambil Lokasi</Text>
      </Pressable>

      {location && (
        <View style={styles.result}>
          <Text style={styles.label}>Latitude</Text>
          <Text style={styles.value}>{location.coords.latitude}</Text>

          <Text style={styles.label}>Longitude</Text>
          <Text style={styles.value}>{location.coords.longitude}</Text>

          <Text style={styles.label}>Accuracy</Text>
          <Text style={styles.value}>{location.coords.accuracy} meter</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  button: { backgroundColor: '#222', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  buttonText: { color: 'white', fontWeight: 'bold' },
  result: { backgroundColor: '#f0f0f0', padding: 16, borderRadius: 8 },
  label: { fontSize: 12, color: '#666', marginTop: 8 },
  value: { fontSize: 16, fontWeight: 'bold' }
});
