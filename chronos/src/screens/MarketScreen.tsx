import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Animated,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { usePlayerStore } from '../store/usePlayerStore';
import { useHaptics } from '../hooks/useHaptics';
import shopItemsData from '../data/shopItems.json';
import { ShopItem } from '../types';

const effectIcons: Record<string, string> = {
  TIME_REDUCTION: '⚡',
  ERROR_MARGIN: '🎯',
  PARALLEL_TASK: '⚛',
};

export default function MarketScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { zk, inventory, purchaseItem } = usePlayerStore();
  const { success, error } = useHaptics();

  const renderItem = ({ item }: { item: ShopItem }) => {
    const owned = inventory.includes(item.id);
    const canAfford = zk >= item.cost;
    const borderColor = owned ? theme.neonGreen : canAfford ? theme.border : theme.dangerRed;

    return (
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.icon]}>{effectIcons[item.effect] ?? '📦'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}>
              {t(item.nameKey)}
            </Text>
            <Text style={[styles.desc, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
              {t(item.descriptionKey)}
            </Text>
          </View>
        </View>
        <View style={styles.cardFooter}>
          <Text style={[styles.cost, { color: '#FFB800', fontFamily: 'ShareTechMono_400Regular' }]}>
            💰 {item.cost} ZK
          </Text>
          {owned ? (
            <View style={[styles.ownedBadge, { backgroundColor: theme.neonGreen }]}>
              <Text style={[styles.ownedText, { fontFamily: 'Orbitron_700Bold' }]}>
                {t('market.owned')}
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[
                styles.buyBtn,
                {
                  borderColor: canAfford ? theme.cyberPurple : theme.dangerRed,
                  opacity: canAfford ? 1 : 0.5,
                },
              ]}
              onPress={() => {
                if (canAfford) {
                  success();
                  purchaseItem(item.id);
                } else {
                  error();
                }
              }}
            >
              <Text style={[styles.buyText, { color: canAfford ? theme.cyberPurple : theme.dangerRed, fontFamily: 'Orbitron_700Bold' }]}>
                {canAfford ? t('market.buy') : t('market.insufficient_zk')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}>
          {t('market.title')}
        </Text>
        <Text style={[styles.balance, { color: '#FFB800', fontFamily: 'ShareTechMono_400Regular' }]}>
          💰 {zk} ZK
        </Text>
      </View>
      <FlatList
        data={shopItemsData as ShopItem[]}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { padding: 16, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, letterSpacing: 4 },
  balance: { fontSize: 14 },
  list: { padding: 16 },
  card: { borderRadius: 12, borderWidth: 1, padding: 16, marginBottom: 14, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 6, elevation: 3 },
  cardHeader: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  icon: { fontSize: 32 },
  name: { fontSize: 13, letterSpacing: 1.5, marginBottom: 4 },
  desc: { fontSize: 12, lineHeight: 18 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cost: { fontSize: 14 },
  buyBtn: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 6 },
  buyText: { fontSize: 11, letterSpacing: 1 },
  ownedBadge: { borderRadius: 4, paddingHorizontal: 10, paddingVertical: 4 },
  ownedText: { fontSize: 10, color: '#000' },
});
