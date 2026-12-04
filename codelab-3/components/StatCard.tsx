import { StyleSheet, Text, View } from "react-native";

interface StatCardProps {
  label: string;
  value: string | number;
  accentColor?: string;
}

export default function StatCard({
  label,
  value,
  accentColor = "#4F46E5",
}: StatCardProps) {
  return (
    <View style={styles.card}>
      <Text style={[styles.value, { color: accentColor }]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  value: {
    fontSize: 20,
    fontWeight: "700",
  },
  label: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "500",
    color: "#64748B",
  },
});
