import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
  useAnimatedStyle,
  interpolate,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CountdownRingProps {
  totalSeconds: number;
  remainingSeconds: number;
  size?: number;
}

function formatTime(seconds: number): string {
  if (seconds <= 0) return '00:00:00';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function CountdownRing({
  totalSeconds,
  remainingSeconds,
  size = 160,
}: CountdownRingProps) {
  const theme = useTheme();
  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = useSharedValue(remainingSeconds / totalSeconds);

  useEffect(() => {
    const pct = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
    progress.value = withTiming(pct, { duration: 900, easing: Easing.linear });
  }, [remainingSeconds]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.2, 1], [0.4, 0.7, 1]),
  }));

  const pct = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  const ringColor = pct > 0.4 ? theme.neonGreen : pct > 0.15 ? '#FFB800' : theme.dangerRed;

  return (
    <Animated.View style={[styles.container, { width: size, height: size }, glowStyle]}>
      <Svg width={size} height={size}>
        {/* Background track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.surfaceElevated}
          strokeWidth={8}
          fill="none"
        />
        {/* Progress arc */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={8}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={[styles.textContainer, { width: size, height: size }]}>
        <Text style={[styles.time, { color: ringColor, fontFamily: 'ShareTechMono_400Regular' }]}>
          {formatTime(Math.max(0, remainingSeconds))}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  textContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  time: { fontSize: 18, letterSpacing: 2 },
});
