import { Feather } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EditorialFonts, EditorialPalette } from '../constants/editorialTheme';
import {
  cancelDailyAlarm,
  completeMissionAndCancelAlert,
  scheduleFiveSecondNotification,
  startMissionWithReminder,
} from '../services/notificationService';

type ActiveTab = 'codelab1' | 'codelab2';
type DurationUnit = 'seconds' | 'minutes';

interface DailyAlarmItem {
  id: string;
  hour: number;
  minute: number;
  title: string;
  body: string;
  isDefault: boolean;
  enabled: boolean;
  notificationId: string | null;
}

const DEFAULT_LUNCH_ALARM: DailyAlarmItem = {
  id: 'default-lunch',
  hour: 12,
  minute: 0,
  title: 'Lunchtime Operative! 🍲',
  body: 'Your favorite Level 5 Seblak spot is open. Order now before it sells out!',
  isDefault: true,
  enabled: false,
  notificationId: null,
};

const DURATION_PRESETS: {
  label: string;
  value: number;
  unit: DurationUnit;
  totalSeconds: number;
}[] = [
  { label: '10 dtk', value: 10, unit: 'seconds', totalSeconds: 10 },
  { label: '1 mnt', value: 1, unit: 'minutes', totalSeconds: 60 },
  { label: '5 mnt', value: 5, unit: 'minutes', totalSeconds: 300 },
  { label: '30 mnt (Default)', value: 30, unit: 'minutes', totalSeconds: 1800 },
];

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${padTwo(mins)}:${padTwo(secs)}`;
}

export default function LocalScreen() {
  const router = useRouter();
  const [status, setStatus] = useState('Belum ada aktivitas.');
  const [activeTab, setActiveTab] = useState<ActiveTab>('codelab1');

  // CODELAB 1 STATE: DAILY ALARMS
  const [alarms, setAlarms] = useState<DailyAlarmItem[]>([DEFAULT_LUNCH_ALARM]);
  const [customHour, setCustomHour] = useState(7);
  const [customMinute, setCustomMinute] = useState(30);
  const [customAlarmTitle, setCustomAlarmTitle] = useState('');

  // CODELAB 2 STATE: MISSION REMINDER
  const [durationInput, setDurationInput] = useState('30');
  const [durationUnit, setDurationUnit] = useState<DurationUnit>('minutes');
  const [missionTitle, setMissionTitle] = useState('Tactical HQ Alert');
  const [activeReminderId, setActiveReminderId] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    if (!activeReminderId) return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setActiveReminderId(null);
          setStatus('Pengingat misi telah berbunyi!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeReminderId]);

  async function ensureNotificationPermission(): Promise<boolean> {
    if (Platform.OS === 'web') return true;
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status: requestedStatus } =
        await Notifications.requestPermissionsAsync();
      finalStatus = requestedStatus;
    }
    if (finalStatus !== 'granted') {
      setStatus('Izin notifikasi tidak diberikan.');
      Alert.alert(
        'Izin Ditolak',
        'Aktifkan izin notifikasi melalui pengaturan perangkat.'
      );
      return false;
    }
    return true;
  }

  // NOTIFIKASI LANGSUNG
  async function sendInstantNotification() {
    try {
      const hasPermission = await ensureNotificationPermission();
      if (!hasPermission) return;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Notifikasi Lokal',
          body: 'Halo! Notifikasi langsung berhasil dikirim.',
          sound: true,
        },
        trigger: Platform.OS === 'android' ? { channelId: 'default' } : null,
      });

      setStatus('Notifikasi langsung berhasil dikirim.');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Gagal mengirim notifikasi.');
    }
  }

  // CODELAB 1: TOGGLE ALARM HARIAN
  async function toggleAlarm(alarmId: string, nextValue: boolean) {
    const target = alarms.find((item) => item.id === alarmId);
    if (!target) return;

    try {
      if (nextValue) {
        const hasPermission = await ensureNotificationPermission();
        if (!hasPermission) return;

        const scheduledId = await scheduleFiveSecondNotification({
          hour: target.hour,
          minute: target.minute,
          title: target.title,
          body: target.body,
        });

        setAlarms((prev) =>
          prev.map((item) =>
            item.id === alarmId
              ? { ...item, enabled: true, notificationId: scheduledId }
              : item
          )
        );
        setStatus(
          `Alarm "${target.title}" aktif setiap hari pukul ${padTwo(
            target.hour
          )}:${padTwo(target.minute)}.`
        );
      } else {
        if (target.notificationId) {
          await cancelDailyAlarm(target.notificationId);
        }

        setAlarms((prev) =>
          prev.map((item) =>
            item.id === alarmId
              ? { ...item, enabled: false, notificationId: null }
              : item
          )
        );
        setStatus(
          `Alarm pukul ${padTwo(target.hour)}:${padTwo(
            target.minute
          )} dinonaktifkan.`
        );
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Gagal mengubah status alarm harian.');
    }
  }

  // CODELAB 1: SIMPAN & JADWALKAN ALARM CUSTOM
  async function addAndScheduleCustomAlarm() {
    try {
      const hasPermission = await ensureNotificationPermission();
      if (!hasPermission) return;

      const title = customAlarmTitle.trim() || 'Pengingat Harian';
      const body = `Alarm harian pukul ${padTwo(customHour)}:${padTwo(
        customMinute
      )} waktunya beraktivitas!`;

      const scheduledId = await scheduleFiveSecondNotification({
        hour: customHour,
        minute: customMinute,
        title,
        body,
      });

      const newAlarm: DailyAlarmItem = {
        id: `custom-${Date.now()}`,
        hour: customHour,
        minute: customMinute,
        title,
        body,
        isDefault: false,
        enabled: true,
        notificationId: scheduledId,
      };

      setAlarms((prev) => [...prev, newAlarm]);
      setCustomAlarmTitle('');
      setStatus(
        `Alarm custom "${title}" dijadwalkan tiap pukul ${padTwo(
          customHour
        )}:${padTwo(customMinute)}.`
      );
      Alert.alert(
        'Alarm Disimpan',
        `Notifikasi "${title}" dijadwalkan setiap hari pukul ${padTwo(
          customHour
        )}:${padTwo(customMinute)}.`
      );
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Gagal menyimpan alarm custom.');
    }
  }

  // CODELAB 1: AKTIFKAN ALARM DEFAULT 12:00
  async function activateDefaultLunchAlarm() {
    setCustomHour(12);
    setCustomMinute(0);
    setCustomAlarmTitle('');

    const defaultAlarm = alarms.find((item) => item.isDefault);
    if (defaultAlarm && !defaultAlarm.enabled) {
      await toggleAlarm(defaultAlarm.id, true);
    } else if (defaultAlarm?.enabled) {
      setStatus('Alarm default Lunchtime (12:00) sudah aktif.');
    }
  }

  // CODELAB 1: HAPUS ALARM CUSTOM
  async function deleteCustomAlarm(alarm: DailyAlarmItem) {
    if (alarm.isDefault) return;
    try {
      if (alarm.enabled && alarm.notificationId) {
        await cancelDailyAlarm(alarm.notificationId);
      }
      setAlarms((prev) => prev.filter((item) => item.id !== alarm.id));
      setStatus(`Alarm "${alarm.title}" dihapus.`);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Gagal menghapus alarm.');
    }
  }

  // CODELAB 2: JADWALKAN PENGINGAT MISI
  async function scheduleMissionReminder() {
    const numericValue = Number(durationInput.replace(/[^0-9]/g, ''));
    if (!numericValue || numericValue <= 0) {
      Alert.alert('Durasi Tidak Valid', 'Masukkan durasi lebih dari 0.');
      return;
    }

    const totalSeconds =
      durationUnit === 'minutes' ? numericValue * 60 : numericValue;

    try {
      const hasPermission = await ensureNotificationPermission();
      if (!hasPermission) return;

      const title = missionTitle.trim() || 'Tactical HQ Alert';
      const body =
        totalSeconds === 1800
          ? 'Operative! Only 5 minutes remaining to secure your sector!'
          : `Pengingat misi (${numericValue} ${
              durationUnit === 'minutes' ? 'menit' : 'detik'
            }) telah tiba!`;

      const scheduledId = await startMissionWithReminder({
        seconds: totalSeconds,
        title,
        body,
      });

      setActiveReminderId(scheduledId);
      setRemainingSeconds(totalSeconds);
      setStatus(
        `Pengingat "${title}" dijadwalkan untuk ${numericValue} ${
          durationUnit === 'minutes' ? 'menit' : 'detik'
        } lagi.`
      );
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Gagal menjadwalkan pengingat.');
    }
  }

  // CODELAB 2: BATALKAN PENGINGAT
  async function cancelMissionReminder() {
    try {
      const canceled = await completeMissionAndCancelAlert();
      setActiveReminderId(null);
      setRemainingSeconds(0);

      if (canceled) {
        setStatus('Pengingat misi berhasil dibatalkan sebelum berbunyi.');
        Alert.alert('Misi Dibatalkan', 'Pengingat terjadwal berhasil dibatalkan.');
      } else {
        setStatus('Tidak ada pengingat aktif untuk dibatalkan.');
        Alert.alert('Informasi', 'Belum ada pengingat aktif.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Gagal membatalkan pengingat.');
    }
  }

  function stepHour(delta: number) {
    setCustomHour((prev) => (prev + delta + 24) % 24);
  }

  function stepMinute(delta: number) {
    setCustomMinute((prev) => (prev + delta + 60) % 60);
  }

  const activeDurationSeconds =
    (Number(durationInput.replace(/[^0-9]/g, '')) || 0) *
    (durationUnit === 'minutes' ? 60 : 1);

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
        <Text style={styles.topBarTag}>LOCAL · CODELAB 01–02</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <View style={styles.headerBlock}>
            <Text style={styles.title}>Local Notifications</Text>
            <Text style={styles.subtitle}>
              Uji notifikasi instan, alarm harian custom, dan timer pengingat.
            </Text>
          </View>

          <View style={styles.statusBox}>
            <View style={styles.statusHeader}>
              <View style={styles.statusDot} />
              <Text style={styles.statusTitle}>STATUS AKTIVITAS</Text>
            </View>
            <Text style={styles.statusValue}>{status}</Text>
          </View>

          {/* NOTIFIKASI LANGSUNG COMPACT */}
          <View style={styles.instantRowCard}>
            <View style={styles.instantTextGroup}>
              <Text style={styles.sectionEyebrow}>INSTAN · TRIGGER LANGSUNG</Text>
              <Text style={styles.instantTitle}>Notifikasi Langsung</Text>
            </View>
            <TouchableOpacity
              style={styles.instantMiniButton}
              activeOpacity={0.82}
              onPress={sendInstantNotification}
            >
              <Feather name="bell" size={15} color={EditorialPalette.white} />
              <Text style={styles.instantMiniButtonText}>Kirim</Text>
            </TouchableOpacity>
          </View>

          {/* SEGMENTED TAB SWITCHER */}
          <View style={styles.tabSwitcher}>
            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === 'codelab1' && styles.tabButtonActive,
              ]}
              activeOpacity={0.8}
              onPress={() => setActiveTab('codelab1')}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  activeTab === 'codelab1' && styles.tabButtonTextActive,
                ]}
              >
                Codelab 1 · Alarm Harian
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === 'codelab2' && styles.tabButtonActive,
              ]}
              activeOpacity={0.8}
              onPress={() => setActiveTab('codelab2')}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  activeTab === 'codelab2' && styles.tabButtonTextActive,
                ]}
              >
                Codelab 2 · Pengingat Misi
              </Text>
            </TouchableOpacity>
          </View>

          {activeTab === 'codelab1' ? (
            <View style={styles.tabContent}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionEyebrow}>
                  DAFTAR ALARM · HARIAN (DAILY)
                </Text>
                <Text style={styles.sectionCountText}>
                  {alarms.filter((a) => a.enabled).length} AKTIF
                </Text>
              </View>

              <View style={styles.alarmList}>
                {alarms.map((alarm) => (
                  <View
                    key={alarm.id}
                    style={[
                      styles.alarmCard,
                      !alarm.enabled && styles.alarmCardInactive,
                    ]}
                  >
                    <View style={styles.alarmInfo}>
                      <View style={styles.alarmTimeRow}>
                        <Text
                          style={[
                            styles.alarmTime,
                            !alarm.enabled && styles.alarmTimeMuted,
                          ]}
                        >
                          {padTwo(alarm.hour)}:{padTwo(alarm.minute)}
                        </Text>
                        <View
                          style={[
                            styles.badgePill,
                            alarm.isDefault
                              ? styles.badgeDefault
                              : styles.badgeCustom,
                          ]}
                        >
                          <Text
                            style={[
                              styles.badgeText,
                              alarm.isDefault
                                ? styles.badgeTextDefault
                                : styles.badgeTextCustom,
                            ]}
                          >
                            {alarm.isDefault ? 'DEFAULT' : 'CUSTOM'}
                          </Text>
                        </View>
                      </View>
                      <Text
                        style={[
                          styles.alarmSubtitle,
                          !alarm.enabled && styles.alarmSubtitleMuted,
                        ]}
                      >
                        {alarm.title} · Harian
                      </Text>
                    </View>

                    <View style={styles.alarmControls}>
                      {!alarm.isDefault && (
                        <TouchableOpacity
                          style={styles.deleteButton}
                          activeOpacity={0.7}
                          onPress={() => deleteCustomAlarm(alarm)}
                        >
                          <Feather
                            name="trash-2"
                            size={16}
                            color={EditorialPalette.softGray}
                          />
                        </TouchableOpacity>
                      )}
                      <Switch
                        value={alarm.enabled}
                        onValueChange={(val) => toggleAlarm(alarm.id, val)}
                        trackColor={{
                          false: '#D5CFC1',
                          true: EditorialPalette.forest,
                        }}
                        thumbColor={EditorialPalette.white}
                      />
                    </View>
                  </View>
                ))}
              </View>

              {/* BUAT ALARM CUSTOM */}
              <View style={styles.panel}>
                <View style={styles.sectionMetaRow}>
                  <Text style={styles.sectionEyebrow}>+ BUAT ALARM CUSTOM</Text>
                  <Feather
                    name="clock"
                    size={15}
                    color={EditorialPalette.forest}
                  />
                </View>
                <Text style={styles.description}>
                  Atur jam dan menit untuk notifikasi berulang setiap hari.
                </Text>

                <View style={styles.stepperRow}>
                  <View style={styles.stepperBox}>
                    <Text style={styles.stepperLabel}>JAM</Text>
                    <View style={styles.stepperControls}>
                      <TouchableOpacity
                        style={styles.stepButton}
                        onPress={() => stepHour(-1)}
                      >
                        <Feather
                          name="minus"
                          size={16}
                          color={EditorialPalette.charcoal}
                        />
                      </TouchableOpacity>
                      <Text style={styles.stepperValue}>
                        {padTwo(customHour)}
                      </Text>
                      <TouchableOpacity
                        style={styles.stepButton}
                        onPress={() => stepHour(1)}
                      >
                        <Feather
                          name="plus"
                          size={16}
                          color={EditorialPalette.charcoal}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <Text style={styles.timeSeparator}>:</Text>

                  <View style={styles.stepperBox}>
                    <Text style={styles.stepperLabel}>MENIT</Text>
                    <View style={styles.stepperControls}>
                      <TouchableOpacity
                        style={styles.stepButton}
                        onPress={() => stepMinute(-1)}
                      >
                        <Feather
                          name="minus"
                          size={16}
                          color={EditorialPalette.charcoal}
                        />
                      </TouchableOpacity>
                      <Text style={styles.stepperValue}>
                        {padTwo(customMinute)}
                      </Text>
                      <TouchableOpacity
                        style={styles.stepButton}
                        onPress={() => stepMinute(1)}
                      >
                        <Feather
                          name="plus"
                          size={16}
                          color={EditorialPalette.charcoal}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                <Text style={styles.inputLabel}>Judul Notifikasi</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Contoh: Persiapan Kuliah"
                  placeholderTextColor={EditorialPalette.softGray}
                  value={customAlarmTitle}
                  onChangeText={setCustomAlarmTitle}
                />

                <View style={styles.buttonGroup}>
                  <TouchableOpacity
                    style={styles.primaryButton}
                    activeOpacity={0.82}
                    onPress={addAndScheduleCustomAlarm}
                  >
                    <Feather
                      name="check"
                      size={16}
                      color={EditorialPalette.white}
                    />
                    <Text style={styles.primaryButtonText}>
                      Simpan & Jadwalkan
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.secondaryForestButton}
                    activeOpacity={0.8}
                    onPress={activateDefaultLunchAlarm}
                  >
                    <Feather
                      name="rotate-ccw"
                      size={15}
                      color={EditorialPalette.forest}
                    />
                    <Text style={styles.secondaryForestButtonText}>
                      Pakai Default (12:00)
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.tabContent}>
              <View style={styles.panel}>
                <View style={styles.sectionMetaRow}>
                  <Text style={[styles.sectionEyebrow, styles.eyebrowTerracotta]}>
                    CODELAB 02 · PENGINGAT MISI
                  </Text>
                  <Feather
                    name="clock"
                    size={15}
                    color={EditorialPalette.terracotta}
                  />
                </View>
                <Text style={styles.sectionTitle}>Pengingat Misi</Text>
                <Text style={styles.description}>
                  Pilih durasi cepat atau custom, lalu batalkan sebelum berbunyi.
                </Text>

                {/* PRESET CHIPS */}
                <Text style={styles.inputLabel}>Preset Cepat</Text>
                <View style={styles.chipRow}>
                  {DURATION_PRESETS.map((preset) => {
                    const isSelected =
                      activeDurationSeconds === preset.totalSeconds;
                    return (
                      <TouchableOpacity
                        key={preset.label}
                        style={[
                          styles.presetChip,
                          isSelected && styles.presetChipActive,
                        ]}
                        activeOpacity={0.8}
                        onPress={() => {
                          setDurationInput(String(preset.value));
                          setDurationUnit(preset.unit);
                        }}
                      >
                        <Text
                          style={[
                            styles.presetChipText,
                            isSelected && styles.presetChipTextActive,
                          ]}
                        >
                          {preset.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* DURASI CUSTOM */}
                <Text style={styles.inputLabel}>Durasi Custom</Text>
                <View style={styles.durationRow}>
                  <TextInput
                    style={[styles.textInput, styles.durationInput]}
                    keyboardType="number-pad"
                    value={durationInput}
                    onChangeText={(text) =>
                      setDurationInput(text.replace(/[^0-9]/g, ''))
                    }
                    placeholder="30"
                    placeholderTextColor={EditorialPalette.softGray}
                  />

                  <View style={styles.unitGroup}>
                    <TouchableOpacity
                      style={[
                        styles.unitPill,
                        durationUnit === 'seconds' && styles.unitPillActive,
                      ]}
                      onPress={() => setDurationUnit('seconds')}
                    >
                      <Text
                        style={[
                          styles.unitPillText,
                          durationUnit === 'seconds' &&
                            styles.unitPillTextActive,
                        ]}
                      >
                        Detik
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.unitPill,
                        durationUnit === 'minutes' && styles.unitPillActive,
                      ]}
                      onPress={() => setDurationUnit('minutes')}
                    >
                      <Text
                        style={[
                          styles.unitPillText,
                          durationUnit === 'minutes' &&
                            styles.unitPillTextActive,
                        ]}
                      >
                        Menit
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* JUDUL PESAN */}
                <Text style={styles.inputLabel}>Judul Pengingat</Text>
                <TextInput
                  style={styles.textInput}
                  value={missionTitle}
                  onChangeText={setMissionTitle}
                  placeholder="Tactical HQ Alert"
                  placeholderTextColor={EditorialPalette.softGray}
                />

                {/* LIVE COUNTDOWN BANNER */}
                {activeReminderId && remainingSeconds > 0 && (
                  <View style={styles.countdownBanner}>
                    <View style={styles.countdownTop}>
                      <View style={styles.countdownDot} />
                      <Text style={styles.countdownTitle}>
                        Pengingat Aktif · {formatCountdown(remainingSeconds)}{' '}
                        tersisa
                      </Text>
                    </View>
                    <Text style={styles.countdownId} numberOfLines={1}>
                      ID: {activeReminderId}
                    </Text>
                  </View>
                )}

                <View style={styles.buttonGroup}>
                  <TouchableOpacity
                    style={styles.primaryButton}
                    activeOpacity={0.82}
                    onPress={scheduleMissionReminder}
                  >
                    <Feather
                      name="clock"
                      size={16}
                      color={EditorialPalette.white}
                    />
                    <Text style={styles.primaryButtonText}>
                      Jadwalkan Pengingat
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.terracottaButton}
                    activeOpacity={0.82}
                    onPress={cancelMissionReminder}
                  >
                    <Feather
                      name="x-circle"
                      size={16}
                      color={EditorialPalette.white}
                    />
                    <Text style={styles.terracottaButtonText}>
                      Batalkan Pengingat
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 36,
  },
  container: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  headerBlock: {
    marginBottom: 16,
  },
  title: {
    fontFamily: EditorialFonts.serif,
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700',
    color: EditorialPalette.charcoal,
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: EditorialPalette.softGray,
  },
  statusBox: {
    backgroundColor: EditorialPalette.surfaceMuted,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: EditorialPalette.forest,
  },
  statusTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: EditorialPalette.softGray,
  },
  statusValue: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
    color: EditorialPalette.charcoal,
  },
  instantRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: EditorialPalette.surface,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
    gap: 12,
  },
  instantTextGroup: {
    flex: 1,
  },
  instantTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: EditorialPalette.charcoal,
    marginTop: 2,
  },
  instantMiniButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: EditorialPalette.forest,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  instantMiniButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: EditorialPalette.white,
  },
  tabSwitcher: {
    flexDirection: 'row',
    backgroundColor: EditorialPalette.surfaceMuted,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 12,
    padding: 4,
    marginBottom: 18,
    gap: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonActive: {
    backgroundColor: EditorialPalette.forest,
  },
  tabButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: EditorialPalette.softGray,
  },
  tabButtonTextActive: {
    color: EditorialPalette.white,
  },
  tabContent: {
    gap: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionCountText: {
    fontFamily: EditorialFonts.mono,
    fontSize: 11,
    fontWeight: '700',
    color: EditorialPalette.forest,
  },
  alarmList: {
    gap: 10,
  },
  alarmCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: EditorialPalette.surface,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 12,
  },
  alarmCardInactive: {
    opacity: 0.78,
  },
  alarmInfo: {
    flex: 1,
  },
  alarmTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  alarmTime: {
    fontFamily: EditorialFonts.mono,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    color: EditorialPalette.charcoal,
  },
  alarmTimeMuted: {
    color: EditorialPalette.softGray,
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeDefault: {
    backgroundColor: EditorialPalette.forestTint,
  },
  badgeCustom: {
    backgroundColor: EditorialPalette.terracottaTint,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  badgeTextDefault: {
    color: EditorialPalette.forest,
  },
  badgeTextCustom: {
    color: EditorialPalette.terracotta,
  },
  alarmSubtitle: {
    fontSize: 13,
    color: EditorialPalette.charcoal,
    fontWeight: '500',
  },
  alarmSubtitleMuted: {
    color: EditorialPalette.softGray,
  },
  alarmControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    padding: 6,
  },
  panel: {
    backgroundColor: EditorialPalette.surface,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 14,
    padding: 18,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: EditorialPalette.charcoal,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    color: EditorialPalette.softGray,
    marginBottom: 14,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 14,
  },
  stepperBox: {
    flex: 1,
    backgroundColor: EditorialPalette.ivory,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  stepperLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: EditorialPalette.softGray,
    marginBottom: 6,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: EditorialPalette.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    fontFamily: EditorialFonts.mono,
    fontSize: 22,
    fontWeight: '700',
    color: EditorialPalette.charcoal,
    minWidth: 32,
    textAlign: 'center',
  },
  timeSeparator: {
    fontFamily: EditorialFonts.mono,
    fontSize: 24,
    fontWeight: '700',
    color: EditorialPalette.softGray,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: EditorialPalette.charcoal,
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: EditorialPalette.ivory,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: EditorialPalette.charcoal,
    marginBottom: 14,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  presetChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: EditorialPalette.ivory,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
  },
  presetChipActive: {
    backgroundColor: EditorialPalette.forest,
    borderColor: EditorialPalette.forest,
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: EditorialPalette.charcoal,
  },
  presetChipTextActive: {
    color: EditorialPalette.white,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  durationInput: {
    flex: 1,
    marginBottom: 0,
    fontFamily: EditorialFonts.mono,
    fontWeight: '700',
  },
  unitGroup: {
    flexDirection: 'row',
    backgroundColor: EditorialPalette.ivory,
    borderWidth: 1,
    borderColor: EditorialPalette.border,
    borderRadius: 10,
    padding: 3,
    gap: 4,
  },
  unitPill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 7,
  },
  unitPillActive: {
    backgroundColor: EditorialPalette.forest,
  },
  unitPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: EditorialPalette.softGray,
  },
  unitPillTextActive: {
    color: EditorialPalette.white,
  },
  countdownBanner: {
    backgroundColor: EditorialPalette.terracottaTint,
    borderWidth: 1,
    borderColor: '#E9C8B0',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  countdownTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  countdownDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: EditorialPalette.terracotta,
  },
  countdownTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: EditorialPalette.charcoal,
  },
  countdownId: {
    fontFamily: EditorialFonts.mono,
    fontSize: 11,
    color: EditorialPalette.softGray,
  },
  buttonGroup: {
    gap: 10,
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
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: EditorialPalette.white,
    letterSpacing: 0.2,
  },
  secondaryForestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: EditorialPalette.forestTint,
    borderWidth: 1,
    borderColor: '#C5D6CD',
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 10,
    minHeight: 48,
  },
  secondaryForestButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: EditorialPalette.forest,
    letterSpacing: 0.2,
  },
  terracottaButton: {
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
  terracottaButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: EditorialPalette.white,
    letterSpacing: 0.2,
  },
});
