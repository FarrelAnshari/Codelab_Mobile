import { View, Text, Pressable, StyleSheet, TouchableOpacity } from "react-native";
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');

  function toggleCameraFacing() {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  }

  if (!permission) {
    return (
      <View style={styles.containerCenter}>
        <Text>Memeriksa permission kamera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.containerCenter}>
        <Text style={styles.textCenter}>Aplikasi membutuhkan akses kamera</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Izinkan Kamera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView style={{ flex: 1 }} facing={facing} />
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.flipButton} onPress={toggleCameraFacing}>
          <Text style={styles.text}>Flip Camera</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  containerCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  textCenter: { textAlign: 'center', marginBottom: 16, fontSize: 16 },
  button: { backgroundColor: '#222', padding: 12, borderRadius: 8 },
  buttonText: { color: 'white', fontWeight: 'bold' },
  buttonContainer: { position: 'absolute', bottom: 40, width: '100%', alignItems: 'center' },
  flipButton: { backgroundColor: 'rgba(0,0,0,0.5)', padding: 12, borderRadius: 8 },
  text: { color: 'white', fontWeight: 'bold' }
});
