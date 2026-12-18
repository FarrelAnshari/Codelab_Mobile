import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';

import { EditorialFonts, EditorialPalette } from '../constants/editorialTheme';

export default function PushScreen() {
  const router = useRouter();
  const [expoPushToken, setExpoPushToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('Perangkat belum didaftarkan.');

  // REGISTER DEVICE AND GET EXPO PUSH TOKEN
  async function registerForPushNotificationsAsync() {
    setLoading(true);
    setStatus('Memeriksa perangkat dan izin notifikasi...');

    try {
      // CHECK PHYSICAL DEVICE
      if (!Device.isDevice) {
        Alert.alert(
          'Perangkat Tidak Didukung',
          'Push notification harus diuji menggunakan perangkat fisik.'
        );
        setStatus('Gunakan perangkat Android atau iOS fisik.');
        return;
      }

      // ANDROID NOTIFICATION CHANNEL
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default Notifications',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF8C42',
        });
      }

      // CHECK PERMISSION
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();

      let finalStatus = existingStatus;

      // REQUEST PERMISSION IF NOT GRANTED
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();

        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        setStatus('Izin notifikasi tidak diberikan.');
        Alert.alert(
          'Izin Ditolak',
          'Aktifkan izin notifikasi melalui pengaturan perangkat.'
        );
        return;
      }

      // GET PROJECT ID
      const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ??
        Constants.easConfig?.projectId;

      if (!projectId) {
        setStatus('Project ID belum ditemukan.');
        Alert.alert(
          'Project ID Tidak Ditemukan',
          'Konfigurasikan EAS Project ID terlebih dahulu.'
        );
        return;
      }

      // GET EXPO PUSH TOKEN
      const token = await Notifications.getExpoPushTokenAsync({
        projectId,
      });

      setExpoPushToken(token.data);
      setStatus('Perangkat berhasil didaftarkan.');

      Alert.alert(
        'Registrasi Berhasil',
        'Expo Push Token berhasil diperoleh.'
      );

      console.log('Expo Push Token:', token.data);
    } catch (error) {
      console.error('Push registration error:', error);
      setStatus('Registrasi gagal.');
      Alert.alert('Error', 'Gagal mendapatkan Expo Push Token.');
    } finally {
      setLoading(false);
    }
  }

  // COPY TOKEN
  async function copyToken() {
    if (!expoPushToken) {
      Alert.alert('Informasi', 'Belum ada token untuk disalin.');
      return;
    }

    await Clipboard.setStringAsync(expoPushToken);
    Alert.alert('Berhasil', 'Expo Push Token berhasil disalin.');
  }

  const statusDotColor = expoPushToken
    ? EditorialPalette.forest
    : loading
      ? EditorialPalette.terracotta
      : EditorialPalette.softGray;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.7}
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/')
          }
        >
          <Feather
            name="arrow-left"
            size={18}
            color={EditorialPalette.charcoal}
          />
          <Text style={styles.backText}>Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.topBarTag}>PUSH · CODELAB 03</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.headerBlock}>
            <Text style={styles.title}>Push Notifications</Text>
            <Text style={styles.subtitle}>
              Daftarkan perangkat dan dapatkan Expo Push Token.
            </Text>
          </View>

          <View
            style={[
              styles.statusBox,
              expoPushToken ? styles.statusBoxRegistered : null,
            ]}
          >
            <View style={styles.statusHeader}>
              <View
                style={[styles.statusDot, { backgroundColor: statusDotColor }]}
              />
              <Text style={styles.statusTitle}>STATUS REGISTRASI</Text>
            </View>
            <Text style={styles.statusValue}>{status}</Text>
          </View>

          <View style={styles.panel}>
            <View style={styles.sectionMetaRow}>
              <Text style={styles.sectionEyebrow}>
                LANGKAH 01 · IZIN PERANGKAT
              </Text>
              <Feather
                name="smartphone"
                size={15}
                color={EditorialPalette.forest}
              />
            </View>
            <Text style={styles.cardTitle}>Registrasi Perangkat</Text>
            <Text style={styles.description}>
              Tekan tombol di bawah untuk meminta izin notifikasi dan
              mendapatkan token unik perangkat.
            </Text>

            <TouchableOpacity
              style={[
                styles.primaryButton,
                loading && styles.primaryButtonDisabled,
              ]}
              activeOpacity={0.82}
              onPress={registerForPushNotificationsAsync}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator
                  size="small"
                  color={EditorialPalette.white}
                />
              ) : (
                <Feather
                  name="shield"
                  size={16}
                  color={EditorialPalette.white}
                />
              )}
              <Text style={styles.primaryButtonText}>
                {loading ? 'Memproses...' : 'Register Device'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tokenSection}>
            <View style={styles.sectionMetaRow}>
              <Text style={[styles.sectionEyebrow, styles.eyebrowTerracotta]}>
                LANGKAH 02 · CREDENTIAL
              </Text>
              <Feather
                name="key"
                size={15}
                color={EditorialPalette.terracotta}
              />
            </View>
            <Text style={styles.cardTitle}>Expo Push Token</Text>

            <View style={styles.tokenBox}>
              <Text
                selectable
                style={[styles.token, !expoPushToken && styles.tokenEmpty]}
              >
                {expoPushToken || 'Token belum tersedia.'}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.copyButton,
                !expoPushToken && styles.copyButtonDisabled,
              ]}
              activeOpacity={0.82}
              onPress={copyToken}
              disabled={!expoPushToken}
            >
              <Feather
                name="copy"
                size={16}
                color={
                  expoPushToken
                    ? EditorialPalette.white
                    : EditorialPalette.softGray
                }
              />
              <Text
                style={[
                  styles.copyButtonText,
                  !expoPushToken && styles.copyButtonTextDisabled,
                ]}
              >
                Salin Token
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footnote}>
            <Feather name="info" size={14} color={EditorialPalette.softGray} />
            <Text style={styles.footnoteText}>
              Push notification dan registrasi token hanya dapat diuji pada
              perangkat fisik Android atau iOS.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: EditorialPalette.ivory,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: EditorialPalette.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingRight: 8,
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: EditorialPalette.charcoal,
  },
  topBarTag: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: EditorialPalette.softGray,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 32,
  },
  container: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  headerBlock: {
    marginBottom: 20,
  },
  title: {
    fontFamily: EditorialFonts.serif,
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700',
    color: EditorialPalette.charcoal,
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: EditorialPalette.softGray,
  },
  statusBox: {
    backgroundColor: EditorialPalette.surfaceMuted,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  statusBoxRegistered: {
    backgroundColor: EditorialPalette.forestTint,
    borderColor: '#C5D6CD',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: EditorialPalette.softGray,
  },
  statusValue: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: EditorialPalette.charcoal,
  },
  panel: {
    backgroundColor: EditorialPalette.surface,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 14,
    padding: 20,
    marginBottom: 24,
  },
  tokenSection: {
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: EditorialPalette.border,
    marginBottom: 24,
  },
  sectionMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: EditorialPalette.forest,
  },
  eyebrowTerracotta: {
    color: EditorialPalette.terracotta,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: EditorialPalette.charcoal,
    marginBottom: 6,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: EditorialPalette.softGray,
    marginBottom: 18,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: EditorialPalette.forest,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 10,
    minHeight: 48,
  },
  primaryButtonDisabled: {
    opacity: 0.72,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: EditorialPalette.white,
    letterSpacing: 0.2,
  },
  tokenBox: {
    backgroundColor: EditorialPalette.surfaceMuted,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 10,
    padding: 14,
    marginTop: 6,
    marginBottom: 14,
  },
  token: {
    fontFamily: EditorialFonts.mono,
    fontSize: 12,
    lineHeight: 20,
    color: EditorialPalette.charcoal,
  },
  tokenEmpty: {
    color: EditorialPalette.softGray,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: EditorialPalette.terracotta,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 10,
    minHeight: 48,
  },
  copyButtonDisabled: {
    backgroundColor: EditorialPalette.surfaceMuted,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
  },
  copyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: EditorialPalette.white,
    letterSpacing: 0.2,
  },
  copyButtonTextDisabled: {
    color: EditorialPalette.softGray,
  },
  footnote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: EditorialPalette.border,
  },
  footnoteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: EditorialPalette.softGray,
  },
});
