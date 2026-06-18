import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Modal,
  TouchableOpacity,
  Alert,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { usePlayerStore } from '../store/usePlayerStore';
import { useTaskTimer } from '../hooks/useTaskTimer';
import { useParadoxGuard } from '../hooks/useParadoxGuard';
import { scheduleTaskNotification, cancelTaskNotification } from '../utils/notifications';
import { useSettingsStore } from '../store/useSettingsStore';
import TaskCard from '../components/TaskCard';
import StatBar from '../components/StatBar';
import TimeLockMiniGame from '../components/TimeLockMiniGame';
import FamobiMiniGame from '../components/FamobiMiniGame';
import ParadoxOverlay from '../components/ParadoxOverlay';
import EmptyState from '../components/EmptyState';
import tasksData from '../data/tasks.json';
import { Task } from '../types';

export default function DashboardScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { notificationsEnabled, miniGameType } = useSettingsStore();

  const { level, zk, stability, activeTasks, inventory, startTask, completeTask, cancelActiveTask, addLogEntry } =
    usePlayerStore();

  const timers = useTaskTimer();
  const { showParadox, hideParadox } = useParadoxGuard();

  const [confirmTask, setConfirmTask] = useState<Task | null>(null);
  const [miniGameTask, setMiniGameTask] = useState<Task | null>(null);

  const hasQuantumCell = inventory.includes('quantum_cell');
  const hasDecoder = inventory.includes('decoder');
  const maxSlots = hasQuantumCell ? 2 : 1;

  const availableTasks = (tasksData as Task[]).filter((t) => t.minLevel <= level);

  const handleStartTask = async (task: Task) => {
    startTask(task.id);
    setConfirmTask(null);

    if (notificationsEnabled) {
      const active = usePlayerStore.getState().activeTasks.find((a) => a.taskId === task.id);
      if (active) {
        await scheduleTaskNotification(task.id, task.titleKey, active.endTime);
      }
    }
  };

  const handleCollect = (task: Task) => {
    setMiniGameTask(task);
  };

  const handleCancelTask = async (task: Task) => {
    cancelActiveTask(task.id);
    setConfirmTask(null);
    await cancelTaskNotification(task.id);
  };

  const handleMiniGameResult = (success: boolean) => {
    if (!miniGameTask) return;
    const flavourCount = success ? 4 : 3;
    const idx = Math.floor(Math.random() * flavourCount);
    const text = t(`flavor.${success ? 'success' : 'fail'}.${idx}`);

    completeTask(miniGameTask.id, success);
    addLogEntry({
      id: `${Date.now()}`,
      taskId: miniGameTask.id,
      timestamp: Date.now(),
      text,
      outcome: success ? 'success' : 'fail',
    });
    setMiniGameTask(null);
  };

  const formatDuration = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}s ${m}d`;
    if (m > 0) return `${m}d ${s}s`;
    return `${s}s`;
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.logo, { color: theme.neonGreen, fontFamily: 'Orbitron_700Bold' }]}>
          CHRONOS
        </Text>
        <View style={styles.stats}>
          <Text style={[styles.statChip, { color: theme.cyberPurple, fontFamily: 'ShareTechMono_400Regular' }]}>
            {t('dashboard.header.level', { level })}
          </Text>
          <Text style={[styles.statChip, { color: '#FFB800', fontFamily: 'ShareTechMono_400Regular' }]}>
            {zk} {t('dashboard.header.zk')}
          </Text>
        </View>
        <View style={styles.stabilityBar}>
          <StatBar value={stability} label={t('dashboard.header.stability')} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {availableTasks.length === 0 ? (
          <EmptyState
            icon="terminal-outline"
            title="NO FEEDS FOUND"
            description={t('dashboard.no_tasks')}
          />
        ) : (
          availableTasks.map((task) => {
            const timer = timers.find((tm) => tm.taskId === task.id);
            const activeTask = activeTasks.find((a) => a.taskId === task.id);
            const isActive = !!activeTask;
            const slotsUsed = activeTasks.length;
            const isLocked = !isActive && slotsUsed >= maxSlots;

            return (
              <TaskCard
                key={task.id}
                task={task}
                activeTask={activeTask}
                remainingSeconds={timer?.remainingSeconds}
                isLocked={isLocked}
                onPress={() => {
                  if (isLocked) {
                    Alert.alert('', t('dashboard.second_slot_locked'));
                  } else {
                    setConfirmTask(task);
                  }
                }}
                onCollect={timer?.isReady ? () => handleCollect(task) : undefined}
              />
            );
          })
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Confirm Modal */}
      {(() => {
        const isTaskActive = confirmTask ? activeTasks.some((a) => a.taskId === confirmTask.id) : false;
        return (
          <Modal visible={!!confirmTask} transparent animationType="fade">
            <View style={styles.modalBackdrop}>
              <View style={[styles.modalBox, { backgroundColor: theme.surface, borderColor: theme.cyberPurple }]}>
                <Text style={[styles.modalTitle, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}>
                  {isTaskActive ? t('dashboard.task.abort_title') : t('dashboard.task.confirm_title')}
                </Text>
                {confirmTask && (
                  <Text style={[styles.modalBody, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                    {isTaskActive
                      ? t('dashboard.task.abort_body')
                      : t('dashboard.task.confirm_body', {
                          duration: formatDuration(confirmTask.durationInSeconds),
                          reward: confirmTask.rewardZK,
                          risk: confirmTask.riskPercent,
                        })}
                  </Text>
                )}
                <View style={styles.modalBtns}>
                  <TouchableOpacity onPress={() => setConfirmTask(null)} style={styles.cancelBtn}>
                    <Text style={[styles.cancelText, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                      {t('settings.reset_cancel')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => confirmTask && (isTaskActive ? handleCancelTask(confirmTask) : handleStartTask(confirmTask))}
                    style={[styles.confirmBtn, { backgroundColor: isTaskActive ? theme.dangerRed : theme.neonGreen }]}
                  >
                    <Text style={[styles.confirmText, { color: isTaskActive ? '#FFF' : '#000', fontFamily: 'Orbitron_700Bold' }]}>
                      {isTaskActive ? t('dashboard.task.abort_confirm') : t('dashboard.task.start')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        );
      })()}

      {/* Mini Game */}
      {miniGameTask && (
        miniGameType === 'arcade' ? (
          <FamobiMiniGame
            visible={!!miniGameTask}
            taskRewardZK={miniGameTask ? miniGameTask.rewardZK : 0}
            onResult={handleMiniGameResult}
            onCancel={() => setMiniGameTask(null)}
          />
        ) : (
          <TimeLockMiniGame
            visible={!!miniGameTask}
            riskPercent={miniGameTask.riskPercent}
            hasDecoder={hasDecoder}
            onResult={handleMiniGameResult}
          />
        )
      )}

      {/* Paradox Overlay */}
      <ParadoxOverlay visible={showParadox} onHide={hideParadox} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { padding: 16, borderBottomWidth: 1 },
  logo: { fontSize: 22, letterSpacing: 6, marginBottom: 8 },
  stats: { flexDirection: 'row', gap: 16, marginBottom: 8 },
  statChip: { fontSize: 13 },
  stabilityBar: {},
  list: { padding: 16 },
  empty: { textAlign: 'center', marginTop: 60, fontSize: 14, lineHeight: 22 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { width: '85%', borderRadius: 14, borderWidth: 1, padding: 24 },
  modalTitle: { fontSize: 16, letterSpacing: 2, marginBottom: 12 },
  modalBody: { fontSize: 13, lineHeight: 22, marginBottom: 20 },
  modalBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 16 },
  cancelText: { fontSize: 13 },
  confirmBtn: { borderRadius: 8, paddingVertical: 10, paddingHorizontal: 20 },
  confirmText: { fontSize: 12, letterSpacing: 1 },
});
