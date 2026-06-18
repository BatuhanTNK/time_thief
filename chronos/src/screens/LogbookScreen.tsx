import React from 'react';
import { View, Text, FlatList, StyleSheet, SafeAreaView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { usePlayerStore } from '../store/usePlayerStore';
import EmptyState from '../components/EmptyState';
import { LogEntry } from '../types';

export default function LogbookScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const logEntries = usePlayerStore((s) => s.logEntries);

  const renderItem = ({ item }: { item: LogEntry }) => {
    const isSuccess = item.outcome === 'success';
    const taskTitle = t(item.taskId ? `task.${item.taskId}.title` : 'logbook.title');
    const date = new Date(item.timestamp);
    const formatted = `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    return (
      <View
        style={[
          styles.entry,
          {
            backgroundColor: theme.surface,
            borderLeftColor: isSuccess ? theme.neonGreen : theme.dangerRed,
          },
        ]}
      >
        <View style={styles.entryHeader}>
          <Text style={[styles.entryTitle, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}>
            {t(`task.${item.taskId}.title`)}
          </Text>
          <View
            style={[
              styles.outcomeBadge,
              { backgroundColor: isSuccess ? 'rgba(57,255,20,0.15)' : 'rgba(255,0,60,0.15)' },
            ]}
          >
            <Text
              style={[
                styles.outcomeText,
                { color: isSuccess ? theme.neonGreen : theme.dangerRed, fontFamily: 'ShareTechMono_400Regular' },
              ]}
            >
              {isSuccess ? t('logbook.success') : t('logbook.fail')}
            </Text>
          </View>
        </View>
        <Text style={[styles.flavor, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
          {item.text}
        </Text>
        <Text style={[styles.timestamp, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
          {formatted}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}>
          {t('logbook.title')}
        </Text>
      </View>

      {logEntries.length === 0 ? (
        <View style={{ flex: 1, padding: 16, justifyContent: 'center' }}>
          <EmptyState
            icon="book-outline"
            title="LOG RECORDER OFFLINE"
            description={t('logbook.empty')}
          />
        </View>
      ) : (
        <FlatList
          data={logEntries}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { padding: 16, borderBottomWidth: 1 },
  title: { fontSize: 18, letterSpacing: 4 },
  list: { padding: 16 },
  entry: {
    borderRadius: 10,
    borderLeftWidth: 3,
    padding: 14,
    marginBottom: 12,
  },
  entryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  entryTitle: { fontSize: 12, letterSpacing: 1.5, flex: 1 },
  outcomeBadge: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  outcomeText: { fontSize: 10 },
  flavor: { fontSize: 12, lineHeight: 18, marginBottom: 6 },
  timestamp: { fontSize: 10, opacity: 0.6 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  empty: { fontSize: 14 },
});
