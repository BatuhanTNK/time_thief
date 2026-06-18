import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';

const { width, height } = Dimensions.get('window');

interface ParadoxOverlayProps {
  visible: boolean;
  onHide: () => void;
}

export default function ParadoxOverlay({ visible, onHide }: ParadoxOverlayProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const opacity = useSharedValue(0);
  const shake = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withSequence(
        withTiming(1, { duration: 100 }),
        withDelay(
          1300,
          withTiming(0, { duration: 200, easing: Easing.out(Easing.ease) }, () => {
            runOnJS(onHide)();
          })
        )
      );
      shake.value = withRepeat(
        withSequence(
          withTiming(12, { duration: 50 }),
          withTiming(-12, { duration: 50 }),
          withTiming(8, { duration: 50 }),
          withTiming(-8, { duration: 50 }),
          withTiming(0, { duration: 50 }),
        ),
        3,
        false
      );
    }
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const textStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, overlayStyle]}>
      <Animated.View style={[styles.content, textStyle]}>
        <Text style={[styles.icon]}>⚠</Text>
        <Text style={[styles.title, { color: theme.dangerRed, fontFamily: 'Orbitron_700Bold' }]}>
          PARADOX
        </Text>
        <Text style={[styles.message, { color: '#FF8080', fontFamily: 'ShareTechMono_400Regular' }]}>
          {t('paradox.detected')}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0,
    width, height,
    backgroundColor: 'rgba(255, 0, 60, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  content: { alignItems: 'center', padding: 32 },
  icon: { fontSize: 56, marginBottom: 12 },
  title: { fontSize: 28, letterSpacing: 8, marginBottom: 16 },
  message: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
});
