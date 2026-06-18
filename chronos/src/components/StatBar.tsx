import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface StatBarProps {
  value: number; // 0-100
  label: string;
}

export default function StatBar({ value, label }: StatBarProps) {
  const theme = useTheme();

  const getBarColor = () => {
    if (value > 60) return theme.neonGreen;
    if (value > 30) return '#FFB800';
    return theme.dangerRed;
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
          {label}
        </Text>
        <Text style={[styles.value, { color: getBarColor(), fontFamily: 'ShareTechMono_400Regular' }]}>
          {value}%
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: theme.surfaceElevated }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${value}%`,
              backgroundColor: getBarColor(),
              shadowColor: getBarColor(),
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.8,
              shadowRadius: 6,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  value: { fontSize: 11, letterSpacing: 1 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
});
