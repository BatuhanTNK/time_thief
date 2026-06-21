import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { CollectibleCard } from '../types';
import { RARITY_COLORS } from '../data/collectibleCards';

interface Props {
  card: CollectibleCard;
  collected: boolean;
  size?: 'small' | 'large';
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function CollectibleCardView({ card, collected, size = 'small' }: Props) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [flipped, setFlipped] = useState(false);

  const flipProgress = useSharedValue(0);

  const handleFlip = () => {
    if (!collected) return;
    const newFlipped = !flipped;
    setFlipped(newFlipped);
    flipProgress.value = withSpring(newFlipped ? 1 : 0, {
      damping: 12,
      stiffness: 80,
    });
  };

  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flipProgress.value, [0, 1], [0, 180]);
    return {
      transform: [{ perspective: 1000 }, { rotateY: `${rotateY}deg` }],
      backfaceVisibility: 'hidden' as any,
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flipProgress.value, [0, 1], [180, 360]);
    return {
      transform: [{ perspective: 1000 }, { rotateY: `${rotateY}deg` }],
      backfaceVisibility: 'hidden' as any,
    };
  });

  const rarityColor = RARITY_COLORS[card.rarity];
  const isSmall = size === 'small';
  const cardWidth = isSmall ? (SCREEN_WIDTH - 80) / 3 : SCREEN_WIDTH - 80;
  const cardHeight = isSmall ? cardWidth * 1.4 : cardWidth * 0.6;

  const rarityStars = {
    common: '★',
    rare: '★★',
    epic: '★★★',
    legendary: '★★★★',
  };

  if (!collected) {
    return (
      <View
        style={[
          styles.card,
          {
            width: cardWidth,
            height: cardHeight,
            backgroundColor: theme.surfaceElevated,
            borderColor: theme.border,
            opacity: 0.4,
          },
        ]}
      >
        <Text style={{ fontSize: isSmall ? 24 : 40, opacity: 0.3 }}>❓</Text>
        <Text style={[styles.lockedText, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
          ???
        </Text>
      </View>
    );
  }

  return (
    <TouchableOpacity
      onPress={handleFlip}
      activeOpacity={0.9}
      style={{ width: cardWidth, height: cardHeight }}
    >
      {/* Front */}
      <Animated.View
        style={[
          styles.card,
          frontStyle,
          {
            width: cardWidth,
            height: cardHeight,
            backgroundColor: card.gradient[0],
            borderColor: rarityColor,
            shadowColor: rarityColor,
            position: 'absolute',
          },
        ]}
      >
        {/* Rarity stars */}
        <Text style={[styles.rarityStars, { color: rarityColor }]}>
          {rarityStars[card.rarity]}
        </Text>

        {/* Icon */}
        <Text style={{ fontSize: isSmall ? 28 : 48, marginBottom: 6 }}>{card.icon}</Text>

        {/* Name */}
        <Text
          style={[
            styles.cardName,
            {
              color: '#fff',
              fontFamily: 'Orbitron_700Bold',
              fontSize: isSmall ? 8 : 14,
            },
          ]}
          numberOfLines={2}
        >
          {t(card.nameKey)}
        </Text>

        {/* Rarity label */}
        <View style={[styles.rarityBadge, { backgroundColor: rarityColor + '30', borderColor: rarityColor }]}>
          <Text
            style={[
              styles.rarityText,
              { color: rarityColor, fontFamily: 'ShareTechMono_400Regular', fontSize: isSmall ? 7 : 10 },
            ]}
          >
            {t(`card.rarity.${card.rarity}`)}
          </Text>
        </View>
      </Animated.View>

      {/* Back */}
      <Animated.View
        style={[
          styles.card,
          backStyle,
          {
            width: cardWidth,
            height: cardHeight,
            backgroundColor: card.gradient[1],
            borderColor: rarityColor,
            shadowColor: rarityColor,
            position: 'absolute',
          },
        ]}
      >
        <Text style={{ fontSize: isSmall ? 16 : 28, marginBottom: 6 }}>{card.icon}</Text>
        <Text
          style={[
            styles.backDesc,
            {
              color: '#ccc',
              fontFamily: 'ShareTechMono_400Regular',
              fontSize: isSmall ? 8 : 12,
            },
          ]}
          numberOfLines={isSmall ? 3 : 6}
        >
          {t(card.descKey)}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
  rarityStars: {
    position: 'absolute',
    top: 6,
    right: 6,
    fontSize: 8,
  },
  cardName: {
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  rarityBadge: {
    borderRadius: 4,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 4,
  },
  rarityText: {
    letterSpacing: 1,
  },
  lockedText: {
    fontSize: 10,
    marginTop: 4,
  },
  backDesc: {
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 4,
  },
});
