import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withRepeat,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { useHaptics } from '../hooks/useHaptics';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const { width } = Dimensions.get('window');
const SIZE = Math.min(width - 80, 280);
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 20;

interface TimeLockMiniGameProps {
  visible: boolean;
  riskPercent: number;
  hasDecoder: boolean;
  onResult: (success: boolean) => void;
}

export default function TimeLockMiniGame({
  visible,
  riskPercent,
  hasDecoder,
  onResult,
}: TimeLockMiniGameProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { medium, warning, success, error } = useHaptics();

  const rotation = useSharedValue(0);
  const missesRef = useRef(0);
  const hitsRef = useRef(0);
  const [misses, setMisses] = React.useState(0);
  const [hits, setHits] = React.useState(0);
  const [done, setDone] = React.useState(false);


  // Speed: riskPercent 0→100 maps to 3000ms→800ms
  const speed = 3000 - riskPercent * 22;
  // Target arc width: base 60° minus risk factor, minimum 15°, decoder adds 15°
  const arcDeg = Math.max(15, 60 - riskPercent * 0.4) + (hasDecoder ? 15 : 0);
  // Target arc starts at 60°
  const targetStart = 60;
  const targetEnd = targetStart + arcDeg;

  useEffect(() => {
    if (visible) {
      missesRef.current = 0;
      hitsRef.current = 0;
      setMisses(0);
      setHits(0);
      setDone(false);
      rotation.value = 0;
      rotation.value = withRepeat(
        withTiming(360, { duration: speed, easing: Easing.linear }),
        -1,
        false
      );
    }
  }, [visible]);

  const handleTap = () => {
    if (done) return;
    const current = rotation.value % 360;
    const hit = current >= targetStart && current <= targetEnd;

    if (hit) {
      hitsRef.current += 1;
      setHits(hitsRef.current);
      if (hitsRef.current >= 3) {
        setDone(true);
        success();
        onResult(true);
      } else {
        medium();
      }
    } else {
      missesRef.current += 1;
      setMisses(missesRef.current);
      if (missesRef.current >= 3) {
        setDone(true);
        error();
        onResult(false);
      } else {
        warning();
      }
    }
  };

  const tapGesture = Gesture.Tap().onEnd(() => runOnJS(handleTap)());

  // Build SVG arc path for target zone
  const polarToXY = (angle: number, r: number) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return { x: CENTER + r * Math.cos(rad), y: CENTER + r * Math.sin(rad) };
  };
  const s = polarToXY(targetStart, RADIUS);
  const e = polarToXY(targetEnd, RADIUS);
  const largeArc = arcDeg > 180 ? 1 : 0;
  const arcPath = `M ${s.x} ${s.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${e.x} ${e.y}`;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={[styles.backdrop, { backgroundColor: 'rgba(0,0,0,0.85)' }]}>
        <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.cyberPurple }]}>
          <Text style={[styles.title, { color: theme.cyberPurple, fontFamily: 'Orbitron_700Bold' }]}>
            {t('minigame.title')}
          </Text>
          <Text style={[styles.tries, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
            {t('minigame.tries', { count: 3 - misses })}  •  Hits: {hits}/3
          </Text>

          <GestureDetector gesture={tapGesture}>
            <View style={{ width: SIZE, height: SIZE }}>
              <Svg width={SIZE} height={SIZE}>
                {/* Track */}
                <Circle cx={CENTER} cy={CENTER} r={RADIUS} stroke={theme.surfaceElevated} strokeWidth={12} fill="none" />
                {/* Target arc */}
                <Path d={arcPath} stroke={theme.neonGreen} strokeWidth={12} fill="none" strokeLinecap="round" />
                {/* Needle */}
                <AnimatedCircle
                  r={8}
                  fill={theme.dangerRed}
                  animatedProps={useAnimatedProps(() => {
                    const rad = ((rotation.value - 90) * Math.PI) / 180;
                    return {
                      cx: CENTER + RADIUS * Math.cos(rad),
                      cy: CENTER + RADIUS * Math.sin(rad),
                    };
                  })}
                />
              </Svg>
            </View>
          </GestureDetector>

          <TouchableOpacity
            style={[styles.tapBtn, { backgroundColor: theme.cyberPurple }]}
            onPress={handleTap}
            activeOpacity={0.7}
          >
            <Text style={[styles.tapText, { color: '#FFF', fontFamily: 'Orbitron_700Bold' }]}>
              {t('minigame.tap')}
            </Text>
          </TouchableOpacity>

          {misses > 0 && !done && (
            <Text style={[styles.missText, { color: theme.dangerRed, fontFamily: 'ShareTechMono_400Regular' }]}>
              {t('minigame.miss', { remaining: 3 - misses })}
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  panel: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    width: width - 40,
  },
  title: { fontSize: 20, letterSpacing: 4, marginBottom: 8 },
  tries: { fontSize: 12, marginBottom: 20 },
  tapBtn: {
    marginTop: 20,
    borderRadius: 10,
    paddingHorizontal: 40,
    paddingVertical: 14,
  },
  tapText: { fontSize: 16, letterSpacing: 3 },
  missText: { marginTop: 12, fontSize: 12 },
});
