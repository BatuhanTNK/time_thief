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
    miniGameType,
    arcadeGameId,
    setTheme,
    setLanguage,
    toggleNotifications,
    toggleHaptic,
    setMiniGameType,
    setArcadeGameId,
  } = useSettingsStore();
  const resetProgress = usePlayerStore((s) => s.resetProgress);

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


  const SectionHeader = ({ label }: { label: string }) => (
    <Text style={[styles.sectionHeader, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
      {label}
    </Text>
  );

  const Row = ({
    label,
    right,
    vertical = false,
  }: {
    label: string;
    right: React.ReactNode;
    vertical?: boolean;
  }) => (
    <View style={[
      styles.row,
      vertical && { flexDirection: 'column', alignItems: 'stretch', gap: 10 },
      { borderBottomColor: theme.border }
    ]}>
      <Text style={[styles.rowLabel, { color: theme.textPrimary, fontFamily: 'ShareTechMono_400Regular' }]}>
        {label}
      </Text>
      <View style={vertical && { alignSelf: 'stretch' }}>
        {right}
      </View>
    </View>
  );

  const SegmentedPick = ({
    options,
    value,
    onChange,
    fullWidth = false,
  }: {
    options: { label: string; value: string }[];
    value: string;
    onChange: (v: string) => void;
    fullWidth?: boolean;
  }) => (
    <View style={[styles.segmented, fullWidth && { width: '100%', justifyContent: 'space-between' }]}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <TouchableOpacity
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[
              styles.segment,
              fullWidth && { flex: 1, alignItems: 'center' },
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
                onValueChange={(val) => {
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
                onValueChange={(val) => {
                  light();
                  toggleHaptic();
                }}
                trackColor={{ false: theme.surfaceElevated, true: theme.cyberPurple }}
                thumbColor={hapticEnabled ? '#fff' : theme.textMuted}
              />
            }
          />
        </View>

        {/* Mini Game */}
        <SectionHeader label={t('settings.minigame_section', 'MİNİ OYUN')} />
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Row
            label={t('settings.minigame_mode', 'Mini Oyun Modu')}
            right={
              <SegmentedPick
                value={miniGameType}
                onChange={(v) => {
                  light();
                  setMiniGameType(v as 'classic' | 'arcade');
                }}
                options={[
                  { label: t('settings.classic_game', 'KLASİK'), value: 'classic' },
                  { label: t('settings.arcade_game', 'ARCADE'), value: 'arcade' },
                ]}
              />
            }
          />
          {miniGameType === 'arcade' && (
            <Row
              label={t('settings.arcade_game_select', 'Arcade Oyunu')}
              vertical
              right={
                <SegmentedPick
                  value={arcadeGameId}
                  onChange={(v) => {
                    light();
                    setArcadeGameId(v);
                  }}
                  fullWidth
                  options={[
                    { label: t('settings.minigame.element', 'Element'), value: 'element-blocks' },
                    { label: t('settings.minigame.bubbles', 'Balon'), value: 'smarty-bubbles' },
                    { label: t('settings.minigame.tennis', 'Tenis'), value: 'table-tennis-world-tour' },
                    { label: t('settings.minigame.solitaire', 'Kart'), value: 'solitaire-classic' },
                  ]}
                />
              }
            />
          )}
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
          style={[styles.dangerBtn, { borderColor: theme.dangerRed }]}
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
