import React from 'react';
import { View, Text, StyleSheet, ImageBackground } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { useHaptics } from '../hooks/useHaptics';
import { GameInfo } from '../data/games';

interface GameCardProps {
  game: GameInfo;
  highScore: number;
  hasMission: boolean;
  onPress: () => void;
}

export default function GameCard({ game, highScore, hasMission, onPress }: GameCardProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { light } = useHaptics();

  const scale = useSharedValue(1);

  const tapGesture = Gesture.Tap()
    .onBegin(() => {
      scale.value = withSpring(0.95, { stiffness: 300 });
    })
    .onFinalize(() => {
      scale.value = withSpring(1, { stiffness: 300 });
    })
    .onEnd(() => {
      runOnJS(light)();
      runOnJS(onPress)();
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View
        style={[
          styles.card,
          cardStyle,
          {
            backgroundColor: theme.surface,
            borderColor: game.color,
            shadowColor: game.color,
          },
        ]}
      >
        <ImageBackground
          source={{ uri: game.imageUrl }}
          style={styles.imageBackground}
          imageStyle={{ borderRadius: 12 }}
          resizeMode="cover"
        >
          {/* Subtle overlay to enhance text readability */}
          <View style={styles.overlay} />

          {/* Badges Row */}
          <View style={styles.topRow}>
            {highScore > 0 ? (
              <View style={[styles.highScoreBadge, { backgroundColor: 'rgba(10, 10, 15, 0.75)' }]}>
                <Text style={styles.highScoreText}>⭐ {highScore}</Text>
              </View>
            ) : (
              <View />
            )}

            {hasMission && (
              <View style={[styles.missionBadge, { backgroundColor: game.color, shadowColor: game.color }]}>
                <Text style={styles.missionBadgeText}>🎯</Text>
              </View>
            )}
          </View>

          {/* Bottom Info Section */}
          <View style={[styles.infoBar, { backgroundColor: 'rgba(13, 13, 20, 0.85)', borderTopColor: 'rgba(255, 255, 255, 0.1)' }]}>
            <Text
              style={[styles.name, { color: '#FFFFFF', fontFamily: 'Orbitron_700Bold' }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {t(game.translationKey)}
            </Text>

            <View style={[styles.playBtn, { borderColor: game.color }]}>
              <Text style={[styles.playText, { color: game.color, fontFamily: 'Orbitron_700Bold' }]}>
                {t('game.play', 'OYNA')}
              </Text>
            </View>
          </View>
        </ImageBackground>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '47%',
    flexGrow: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    minHeight: 160,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  imageBackground: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10, 10, 15, 0.35)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
  },
  highScoreBadge: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  highScoreText: {
    fontSize: 9,
    color: '#FFB800',
    fontFamily: 'ShareTechMono_400Regular',
  },
  missionBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
    elevation: 3,
  },
  missionBadgeText: {
    fontSize: 10,
  },
  infoBar: {
    padding: 8,
    borderTopWidth: 0.5,
    alignItems: 'center',
  },
  name: {
    fontSize: 11,
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  playBtn: {
    borderWidth: 1.2,
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 3,
  },
  playText: {
    fontSize: 8.5,
    letterSpacing: 1.5,
  },
});

