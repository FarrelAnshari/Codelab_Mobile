import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EditorialFonts, EditorialPalette } from '../constants/editorialTheme';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.mainContent}>
            <View style={styles.headerBlock}>
              <View style={styles.eyebrowRow}>
                <View style={styles.eyebrowDot} />
                <Text style={styles.eyebrowText}>MODUL 06 · NOTIFIKASI</Text>
              </View>

              <Text style={styles.title}>Notification Center</Text>

              <Text style={styles.description}>
                Selamat datang! Pilih fitur notifikasi yang ingin kamu coba.
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>PILIH MODUL</Text>
              <Text style={styles.sectionCount}>02 FITUR</Text>
            </View>

            <View style={styles.moduleList}>
              <TouchableOpacity
                style={styles.moduleItem}
                activeOpacity={0.78}
                onPress={() => router.push('/local')}
              >
                <View style={styles.moduleTopRow}>
                  <View style={[styles.iconBadge, styles.iconBadgeForest]}>
                    <Feather name="bell" size={18} color={EditorialPalette.forest} />
                  </View>
                  <Text style={[styles.moduleTag, styles.moduleTagForest]}>
                    CODELAB 01–02
                  </Text>
                </View>

                <Text style={styles.moduleTitle}>Local Notification</Text>
                <Text style={styles.moduleDescription}>
                  Kirim dan jadwalkan notifikasi lokal.
                </Text>

                <View style={styles.moduleFooter}>
                  <Text style={[styles.moduleAction, styles.moduleActionForest]}>
                    Buka modul
                  </Text>
                  <Feather
                    name="arrow-right"
                    size={16}
                    color={EditorialPalette.forest}
                  />
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.moduleItem}
                activeOpacity={0.78}
                onPress={() => router.push('/push')}
              >
                <View style={styles.moduleTopRow}>
                  <View style={[styles.iconBadge, styles.iconBadgeTerracotta]}>
                    <Feather
                      name="radio"
                      size={18}
                      color={EditorialPalette.terracotta}
                    />
                  </View>
                  <Text style={[styles.moduleTag, styles.moduleTagTerracotta]}>
                    CODELAB 03 · FCM
                  </Text>
                </View>

                <Text style={styles.moduleTitle}>Push Notification</Text>
                <Text style={styles.moduleDescription}>
                  Registrasi perangkat dan dapatkan Expo Push Token.
                </Text>

                <View style={styles.moduleFooter}>
                  <Text
                    style={[styles.moduleAction, styles.moduleActionTerracotta]}
                  >
                    Buka modul
                  </Text>
                  <Feather
                    name="arrow-right"
                    size={16}
                    color={EditorialPalette.terracotta}
                  />
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.overviewSection}>
              <Text style={styles.overviewHeading}>CAKUPAN PRAKTIKUM</Text>

              <View style={styles.overviewRow}>
                <Text style={styles.overviewIndex}>01</Text>
                <Text style={styles.overviewText}>
                  Notifikasi instan & penjadwalan harian otomatis
                </Text>
              </View>

              <View style={styles.overviewRow}>
                <Text style={styles.overviewIndex}>02</Text>
                <Text style={styles.overviewText}>
                  Pengingat misi 30 menit dan pembatalan alarm
                </Text>
              </View>

              <View style={[styles.overviewRow, styles.overviewRowLast]}>
                <Text style={styles.overviewIndex}>03</Text>
                <Text style={styles.overviewText}>
                  Registrasi Expo Push Token & navigasi deep link
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Praktikum Pemrograman Mobile</Text>
            <Text style={styles.footerEdition}>Edisi 2026</Text>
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    justifyContent: 'space-between',
  },
  mainContent: {
    paddingTop: 12,
  },
  headerBlock: {
    marginBottom: 4,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: EditorialPalette.terracotta,
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.8,
    color: EditorialPalette.softGray,
  },
  title: {
    fontFamily: EditorialFonts.serif,
    fontSize: 34,
    lineHeight: 42,
    fontWeight: '700',
    color: EditorialPalette.charcoal,
    letterSpacing: -0.4,
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    color: EditorialPalette.softGray,
  },
  divider: {
    height: 1,
    backgroundColor: EditorialPalette.border,
    marginVertical: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
    color: EditorialPalette.softGray,
  },
  sectionCount: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: EditorialPalette.softGray,
  },
  moduleList: {
    gap: 14,
  },
  moduleItem: {
    backgroundColor: EditorialPalette.surface,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 14,
    padding: 20,
  },
  moduleTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgeForest: {
    backgroundColor: EditorialPalette.forestTint,
  },
  iconBadgeTerracotta: {
    backgroundColor: EditorialPalette.terracottaTint,
  },
  moduleTag: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  moduleTagForest: {
    color: EditorialPalette.forest,
  },
  moduleTagTerracotta: {
    color: EditorialPalette.terracotta,
  },
  moduleTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: EditorialPalette.charcoal,
    marginBottom: 6,
  },
  moduleDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: EditorialPalette.softGray,
    marginBottom: 18,
  },
  moduleFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: EditorialPalette.border,
  },
  moduleAction: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  moduleActionForest: {
    color: EditorialPalette.forest,
  },
  moduleActionTerracotta: {
    color: EditorialPalette.terracotta,
  },
  overviewSection: {
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: EditorialPalette.border,
  },
  overviewHeading: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
    color: EditorialPalette.softGray,
    marginBottom: 12,
  },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 14,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: EditorialPalette.border,
  },
  overviewRowLast: {
    borderBottomWidth: 0,
  },
  overviewIndex: {
    fontFamily: EditorialFonts.mono,
    fontSize: 12,
    fontWeight: '700',
    color: EditorialPalette.forest,
  },
  overviewText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: EditorialPalette.charcoal,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 28,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: EditorialPalette.border,
  },
  footerText: {
    fontSize: 12,
    color: EditorialPalette.softGray,
  },
  footerEdition: {
    fontFamily: EditorialFonts.mono,
    fontSize: 11,
    color: EditorialPalette.softGray,
  },
});
