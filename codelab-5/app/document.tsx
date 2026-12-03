import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import * as DocumentPicker from "expo-document-picker";

export default function DocumentScreen() {
  const [document, setDocument] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

  async function pickDocument() {
    const result = await DocumentPicker.getDocumentAsync({});

    if (result.canceled) {
      return;
    }

    if (result.assets && result.assets.length > 0) {
      setDocument(result.assets[0]);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}> Document Access </Text>

      <Pressable style={styles.button} onPress={pickDocument}>
        <Text style={styles.buttonText}>Pilih Dokumen</Text>
      </Pressable>

      {document && (
        <View style={styles.result}>
          <Text style={styles.label}>Nama File</Text>
          <Text style={styles.value}>{document.name}</Text>

          <Text style={styles.label}>Ukuran</Text>
          <Text style={styles.value}>{document.size ? `${document.size} bytes` : "Tidak diketahui"}</Text>

          <Text style={styles.label}>MIME Type</Text>
          <Text style={styles.value}>{document.mimeType ?? "Tidak diketahui"}</Text>

          <Text style={styles.label}>URI</Text>
          <Text style={styles.uri}>{document.uri}</Text>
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
  value: { fontSize: 16, fontWeight: 'bold' },
  uri: { fontSize: 10, color: '#333', marginTop: 4 }
});
