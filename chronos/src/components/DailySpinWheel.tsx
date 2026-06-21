import React, { useState, useCallback } from 'react';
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
  withTiming,
  withSequence,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import Svg, { Path, G, Text as SvgText } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { useHaptics } from '../hooks/useHaptics';
import { usePlayerStore, SPIN_SEGMENTS } from '../store/usePlayerStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const WHEEL_SIZE = Math.min(SCREEN_WIDTH - 60, 320);
const WHEEL_RADIUS = WHEEL_SIZE / 2;
const CENTER = WHEEL_RADIUS;
const NUM_SEGMENTS = SPIN_SEGMENTS.length;
const SEGMENT_ANGLE = 360 / NUM_SEGMENTS;

const SEGMENT_COLORS = [
  '#39FF14', '#9D00FF', '#FF003C', '#FFB800',
  '#00F0FF', '#FF00A0', '#8BC34A', '#E91E63',
];

const SEGMENT_EMOJIS = ['💰', '💰', '💰', '💰', '⚡', '✨', '🃏', '💰'];

interface Props {
  visible: boolean;
  onClose: () => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export default function DailySpinWheel({ visible, onClose }: Props) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { success, medium, warning } = useHaptics();

  const spinWheel = usePlayerStore((s) => s.spinWheel);
  const canSpin = usePlayerStore((s) => s.canSpinToday());

  const rotation = useSharedValue(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<{ reward: any; segmentIndex: number } | null>(null);
  const [showResult, setShowResult] = useState(false);

  const resultScale = useSharedValue(0);

  const handleSpin = useCallback(() => {
    if (spinning || !canSpin) return;

    setSpinning(true);
    setShowResult(false);
    medium();

    // Execute spin logic to get result
    const spinResult = spinWheel();
    if (!spinResult) {
      setSpinning(false);
      return;
    }

    // Calculate final angle: the winning segment should be at the top (pointer position)
    // Pointer is at top center. Segment 0 starts at angle 0.
    // We need the center of the winning segment to align with the top.
    const segCenter = spinResult.segmentIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
    // The wheel needs to rotate so that segCenter is at 0 (top)
    // Total rotation = multiple full spins + offset to land on segment
    const fullSpins = 5 + Math.floor(Math.random() * 3); // 5-7 full spins
    const targetAngle = fullSpins * 360 + (360 - segCenter);

    rotation.value = withTiming(targetAngle, {
      duration: 4000,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
    }, (finished) => {
      if (finished) {
        runOnJS(onSpinComplete)(spinResult);
      }
    });
  }, [spinning, canSpin]);

  const onSpinComplete = (spinResult: { reward: any; segmentIndex: number }) => {
    success();
    setResult(spinResult);
    setShowResult(true);
    setSpinning(false);

    resultScale.value = 0;
    resultScale.value = withSequence(
      withTiming(1.2, { duration: 300, easing: Easing.out(Easing.back(1.5)) }),
      withTiming(1, { duration: 200 })
    );
  };

  const handleClose = () => {
    rotation.value = 0;
    setResult(null);
    setShowResult(false);
    setSpinning(false);
    onClose();
  };

  const wheelStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const resultStyle = useAnimatedStyle(() => ({
    transform: [{ scale: resultScale.value }],
    opacity: resultScale.value,
  }));

  const rewardEmoji = result ? SEGMENT_EMOJIS[result.segmentIndex] : '';
  const rewardText = result ? t(result.reward.labelKey) : '';

  return (
    <Modal visible={visible} animationType="fade" transparent statusBarTranslucent>
      <View style={[styles.overlay, { backgroundColor: 'rgba(0,0,0,0.85)' }]}>
        <View style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {/* Title */}
          <Text style={[styles.title, { color: theme.neonGreen, fontFamily: 'Orbitron_700Bold' }]}>
            {t('spin.title', 'GÜNLÜK ÇARK')}
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
            {canSpin && !showResult
              ? t('spin.tap_to_spin', 'Çarkı çevirmek için dokun!')
              : showResult
                ? t('spin.congrats', 'Tebrikler! 🎉')
                : t('spin.already_spun', 'Yarın tekrar gel!')}
          </Text>

          {/* Wheel */}
          <View style={styles.wheelContainer}>
            {/* Pointer arrow */}
            <View style={styles.pointer}>
              <Text style={{ fontSize: 28 }}>▼</Text>
            </View>

            <Animated.View style={[styles.wheel, wheelStyle]}>
              <Svg width={WHEEL_SIZE} height={WHEEL_SIZE} viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}>
                {SPIN_SEGMENTS.map((seg, i) => {
                  const startAngle = i * SEGMENT_ANGLE;
                  const endAngle = startAngle + SEGMENT_ANGLE;
                  const d = arcPath(CENTER, CENTER, WHEEL_RADIUS - 2, startAngle, endAngle);

                  // Label position
                  const labelAngle = startAngle + SEGMENT_ANGLE / 2;
                  const labelR = WHEEL_RADIUS * 0.65;
                  const labelPos = polarToCartesian(CENTER, CENTER, labelR, labelAngle);

                  return (
                    <G key={i}>
                      <Path
                        d={d}
                        fill={SEGMENT_COLORS[i]}
                        stroke={theme.background}
                        strokeWidth={2}
                        opacity={0.85}
                      />
                      <SvgText
                        x={labelPos.x}
                        y={labelPos.y}
                        fill="#000"
                        fontSize={11}
                        fontWeight="bold"
                        textAnchor="middle"
                        alignmentBaseline="central"
                      >
                        {SEGMENT_EMOJIS[i]}
                      </SvgText>
                    </G>
                  );
                })}
                {/* Center circle */}
                <Path
                  d={arcPath(CENTER, CENTER, 28, 0, 359.9)}
                  fill={theme.background}
                  stroke={theme.neonGreen}
                  strokeWidth={2}
                />
                <SvgText
                  x={CENTER}
                  y={CENTER}
                  fill={theme.neonGreen}
                  fontSize={16}
                  fontWeight="bold"
                  textAnchor="middle"
                  alignmentBaseline="central"
                >
                  ⏳
                </SvgText>
              </Svg>
            </Animated.View>
          </View>

          {/* Segment labels (below wheel) */}
          <View style={styles.segmentLabels}>
            {SPIN_SEGMENTS.map((seg, i) => (
              <View key={i} style={[styles.labelChip, { backgroundColor: SEGMENT_COLORS[i] + '20', borderColor: SEGMENT_COLORS[i] }]}>
                <Text style={{ fontSize: 8, color: SEGMENT_COLORS[i], fontFamily: 'ShareTechMono_400Regular' }}>
                  {SEGMENT_EMOJIS[i]} {t(seg.labelKey)}
                </Text>
              </View>
            ))}
          </View>

          {/* Result */}
          {showResult && result && (
            <Animated.View style={[styles.resultContainer, resultStyle, { backgroundColor: SEGMENT_COLORS[result.segmentIndex] + '20', borderColor: SEGMENT_COLORS[result.segmentIndex] }]}>
              <Text style={{ fontSize: 36 }}>{rewardEmoji}</Text>
              <Text style={[styles.resultText, { color: SEGMENT_COLORS[result.segmentIndex], fontFamily: 'Orbitron_700Bold' }]}>
                {rewardText}
              </Text>
            </Animated.View>
          )}

          {/* Buttons */}
          <View style={styles.buttons}>
            {canSpin && !showResult ? (
              <TouchableOpacity
                style={[styles.spinBtn, { backgroundColor: theme.neonGreen, opacity: spinning ? 0.5 : 1 }]}
                onPress={handleSpin}
                disabled={spinning}
              >
                <Text style={[styles.spinBtnText, { fontFamily: 'Orbitron_700Bold' }]}>
                  {spinning ? t('spin.spinning', 'ÇEVRİLİYOR...') : t('spin.spin', 'ÇEVİR!')}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.closeBtn, { borderColor: theme.textMuted }]}
                onPress={handleClose}
              >
                <Text style={[styles.closeBtnText, { color: theme.textMuted, fontFamily: 'Orbitron_700Bold' }]}>
                  {t('spin.close', 'KAPAT')}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  container: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
  },
  title: {
    fontSize: 18,
    letterSpacing: 4,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    marginBottom: 16,
  },
  wheelContainer: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  pointer: {
    position: 'absolute',
    top: -10,
    zIndex: 10,
    alignItems: 'center',
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
  },
  segmentLabels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 4,
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  labelChip: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  resultContainer: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 12,
  },
  resultText: {
    fontSize: 14,
    letterSpacing: 2,
    marginTop: 6,
  },
  buttons: {
    width: '100%',
    paddingHorizontal: 20,
  },
  spinBtn: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  spinBtnText: {
    fontSize: 16,
    color: '#000',
    letterSpacing: 3,
  },
  closeBtn: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 13,
    letterSpacing: 2,
  },
});
