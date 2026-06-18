import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

interface EmptyStateProps {
  icon: React.ComponentProps<typeof Ionicons>['name'] | string;
  title: string;
  description: string;
  isEmoji?: boolean;
}

export default function EmptyState({ icon, title, description, isEmoji = false }: EmptyStateProps) {
  const theme = useTheme();
  
  const pulseScale = useSharedValue(1);
  const opacity = useSharedValue(0.4);
  const scanlineY = useSharedValue(-20);

  useEffect(() => {
    // Pulse animation
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1200, easing: Easing.ease }),
        withTiming(1, { duration: 1200, easing: Easing.ease })
      ),
      -1,
      false
    );

    // Glow flicker animation
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 800, easing: Easing.linear }),
        withTiming(0.4, { duration: 800, easing: Easing.linear })
      ),
      -1,
      false
    );

    // Scanline vertical sweep animation
    scanlineY.value = withRepeat(
      withTiming(120, { duration: 4000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const scanlineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanlineY.value }],
  }));

  return (
    <View style={[styles.container, { borderColor: theme.border, backgroundColor: theme.surface }]}>
      {/* Scanline overlay */}
      <View style={styles.scanlineArea}>
        <Animated.View style={[styles.scanline, scanlineStyle, { backgroundColor: theme.cyberPurple }]} />
      </View>

      <Animated.View style={[styles.iconWrapper, pulseStyle, { borderColor: theme.cyberPurple, backgroundColor: theme.surfaceElevated }]}>
        {isEmoji ? (
          <Text style={styles.emoji}>{icon}</Text>
        ) : (
          <Ionicons name={icon as any} size={42} color={theme.neonGreen} style={styles.iconGlow} />
        )}
        <Animated.View style={[styles.glowBorder, glowStyle, { borderColor: theme.neonGreen }]} />
      </Animated.View>

      <Text style={[styles.title, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}>
        {title}
      </Text>
      <Text style={[styles.description, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    overflow: 'hidden',
    position: 'relative',
    borderStyle: 'dashed',
  },
  scanlineArea: {
    ...StyleSheet.absoluteFill,
    opacity: 0.15,
  },
  scanline: {
    height: 2,
    width: '100%',
    opacity: 0.8,
  },
  iconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  glowBorder: {
    ...StyleSheet.absoluteFill,
    borderRadius: 40,
    borderWidth: 2,
  },
  iconGlow: {
    textShadowColor: 'rgba(57, 255, 20, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  emoji: {
    fontSize: 36,
  },
  title: {
    fontSize: 14,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  description: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    maxWidth: '85%',
  },
});
