import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Native Device Access</Text>
      <Text style={styles.subtitle}>
        Contoh akses fitur perangkat menggunakan Expo
      </Text>

      <Pressable style={styles.button} onPress={() => router.push("/camera")}>
        <Text style={styles.buttonText}>Camera</Text>
      </Pressable>

      <Pressable style={styles.button} onPress={() => router.push("/location")}>
        <Text style={styles.buttonText}>Location / GPS</Text>
      </Pressable>

      <Pressable style={styles.button} onPress={() => router.push("/document")}>
        <Text style={styles.buttonText}>Document Picker</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 24,
  },
  button: {
    backgroundColor: "#222",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});
