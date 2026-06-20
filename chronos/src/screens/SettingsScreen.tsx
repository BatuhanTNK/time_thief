import React from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  Alert,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import Constants from 'expo-constants';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { useSettingsStore } from '../store/useSettingsStore';
import { usePlayerStore } from '../store/usePlayerStore';
import { useHaptics } from '../hooks/useHaptics';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { light, warning, success } = useHaptics();

  const {
    theme: themePref,
    language,
    notificationsEnabled,
    hapticEnabled,
    setTheme,
    setLanguage,
    toggleNotifications,
    toggleHaptic,
  } = useSettingsStore();

  const resetProgress = usePlayerStore((s) => s.resetProgress);
  const resetMissions = usePlayerStore((s) => s.resetMissions);
  const completedMissionIds = usePlayerStore((s) => s.completedMissionIds);
  const totalGamesPlayed = usePlayerStore((s) => s.totalGamesPlayed);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  const handleReset = () => {
    warning();
    Alert.alert(
      t('settings.reset'),
      t('settings.reset_confirm'),
      [
        { text: t('settings.reset_cancel'), style: 'cancel' },
        {
          text: t('settings.reset_ok'),
          style: 'destructive',
          onPress: () => {
            success();
            resetProgress();
          },
        },
      ]
    );
  };

  const handleResetMissions = () => {
    warning();
    Alert.alert(
      t('settings.reset_missions', 'Görevleri Sıfırla'),
      t('settings.reset_missions_confirm', 'Tüm görev ilerlemesi sıfırlanacak ve yeni görevler atanacak. Emin misin?'),
      [
        { text: t('settings.reset_cancel'), style: 'cancel' },
        {
          text: t('settings.reset_ok'),
          style: 'destructive',
          onPress: () => {
            success();
            resetMissions();
          },
        },
      ]
    );
  };

  const SectionHeader = ({ label }: { label: string }) => (
    <Text style={[styles.sectionHeader, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
      {label}
    </Text>
  );

  const Row = ({
    label,
    right,
  }: {
    label: string;
    right: React.ReactNode;
  }) => (
    <View style={[styles.row, { borderBottomColor: theme.border }]}>
      <Text style={[styles.rowLabel, { color: theme.textPrimary, fontFamily: 'ShareTechMono_400Regular' }]}>
        {label}
      </Text>
      {right}
    </View>
  );

  const SegmentedPick = ({
    options,
    value,
    onChange,
  }: {
    options: { label: string; value: string }[];
    value: string;
    onChange: (v: string) => void;
  }) => (
    <View style={styles.segmented}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <TouchableOpacity
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[
              styles.segment,
              {
                backgroundColor: active ? theme.neonGreen : theme.surfaceElevated,
                borderColor: active ? theme.neonGreen : theme.border,
              },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                { color: active ? '#000' : theme.textMuted, fontFamily: 'Orbitron_700Bold' },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}>
          {t('settings.title')}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Appearance */}
        <SectionHeader label={t('settings.appearance')} />
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Row
            label={t('settings.theme')}
            right={
              <SegmentedPick
                value={themePref}
                onChange={(v) => {
                  light();
                  setTheme(v as 'dark' | 'light');
                }}
                options={[
                  { label: t('settings.theme.dark'), value: 'dark' },
                  { label: t('settings.theme.light'), value: 'light' },
                ]}
              />
            }
          />
          <Row
            label={t('settings.language')}
            right={
              <SegmentedPick
                value={language}
                onChange={(v) => {
                  light();
                  setLanguage(v as 'tr' | 'en');
                }}
                options={[
                  { label: 'TR', value: 'tr' },
                  { label: 'EN', value: 'en' },
                ]}
              />
            }
          />
        </View>

        {/* Notifications */}
        <SectionHeader label={t('settings.notifications')} />
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Row
            label={t('settings.notifications')}
            right={
              <Switch
                value={notificationsEnabled}
                onValueChange={() => {
                  light();
                  toggleNotifications();
                }}
                trackColor={{ false: theme.surfaceElevated, true: theme.neonGreen }}
                thumbColor={notificationsEnabled ? '#000' : theme.textMuted}
              />
            }
          />
          <Row
            label={t('settings.haptic')}
            right={
              <Switch
                value={hapticEnabled}
                onValueChange={() => {
                  light();
                  toggleHaptic();
                }}
                trackColor={{ false: theme.surfaceElevated, true: theme.cyberPurple }}
                thumbColor={hapticEnabled ? '#fff' : theme.textMuted}
              />
            }
          />
        </View>

        {/* Stats */}
        <SectionHeader label={t('settings.stats', 'İSTATİSTİKLER')} />
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Row
            label={t('settings.games_played', 'Oynanan Oyun')}
            right={
              <Text style={[styles.statValue, { color: theme.neonGreen, fontFamily: 'ShareTechMono_400Regular' }]}>
                {totalGamesPlayed}
              </Text>
            }
          />
          <Row
            label={t('settings.missions_done', 'Tamamlanan Görev')}
            right={
              <Text style={[styles.statValue, { color: theme.cyberPurple, fontFamily: 'ShareTechMono_400Regular' }]}>
                {completedMissionIds.length}
              </Text>
            }
          />
        </View>

        {/* About */}
        <SectionHeader label={t('settings.about')} />
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Row
            label={t('settings.version')}
            right={
              <Text style={[styles.versionText, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                v{version}
              </Text>
            }
          />
        </View>

        {/* Danger Zone */}
        <SectionHeader label={t('settings.danger')} />
        <TouchableOpacity
          style={[styles.dangerBtn, { borderColor: '#FFCC00' }]}
          onPress={handleResetMissions}
        >
          <Text style={[styles.dangerText, { color: '#FFCC00', fontFamily: 'Orbitron_700Bold' }]}>
            {t('settings.reset_missions', 'GÖREVLERİ SIFIRLA')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.dangerBtn, { borderColor: theme.dangerRed, marginTop: 10 }]}
          onPress={handleReset}
        >
          <Text style={[styles.dangerText, { color: theme.dangerRed, fontFamily: 'Orbitron_700Bold' }]}>
            {t('settings.reset')}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { padding: 16, borderBottomWidth: 1 },
  title: { fontSize: 18, letterSpacing: 4 },
  scroll: { padding: 16 },
  sectionHeader: {
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  section: { borderRadius: 12, overflow: 'hidden', marginBottom: 4 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: { fontSize: 14, flex: 1 },
  segmented: { flexDirection: 'row', gap: 6 },
  segment: { borderRadius: 6, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  segmentText: { fontSize: 10, letterSpacing: 1 },
  statValue: { fontSize: 16 },
  versionText: { fontSize: 13 },
  dangerBtn: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  dangerText: { fontSize: 13, letterSpacing: 2 },
});
