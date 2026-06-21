import { CollectibleCard } from '../types';

const COLLECTIBLE_CARDS: CollectibleCard[] = [
  // ===== COMMON (8) =====
  {
    id: 'data_chip',
    nameKey: 'card.data_chip.name',
    descKey: 'card.data_chip.desc',
    rarity: 'common',
    icon: '💾',
    gradient: ['#1a1a2e', '#16213e'],
    category: 'tech',
  },
  {
    id: 'neon_cable',
    nameKey: 'card.neon_cable.name',
    descKey: 'card.neon_cable.desc',
    rarity: 'common',
    icon: '🔌',
    gradient: ['#0f3460', '#16213e'],
    category: 'tech',
  },
  {
    id: 'cipher_breaker',
    nameKey: 'card.cipher_breaker.name',
    descKey: 'card.cipher_breaker.desc',
    rarity: 'common',
    icon: '🔓',
    gradient: ['#1b1b2f', '#162447'],
    category: 'hacker',
  },
  {
    id: 'proxy_shield',
    nameKey: 'card.proxy_shield.name',
    descKey: 'card.proxy_shield.desc',
    rarity: 'common',
    icon: '🛡️',
    gradient: ['#1f1f38', '#2b2b4a'],
    category: 'cyber',
  },
  {
    id: 'neural_link',
    nameKey: 'card.neural_link.name',
    descKey: 'card.neural_link.desc',
    rarity: 'common',
    icon: '🧠',
    gradient: ['#1a1a3e', '#2a1a4e'],
    category: 'cyber',
  },
  {
    id: 'virus_sample',
    nameKey: 'card.virus_sample.name',
    descKey: 'card.virus_sample.desc',
    rarity: 'common',
    icon: '🦠',
    gradient: ['#0d1b0e', '#1a3a1e'],
    category: 'hacker',
  },
  {
    id: 'signal_jammer',
    nameKey: 'card.signal_jammer.name',
    descKey: 'card.signal_jammer.desc',
    rarity: 'common',
    icon: '📡',
    gradient: ['#1a1a2e', '#0f3460'],
    category: 'tech',
  },
  {
    id: 'digital_mask',
    nameKey: 'card.digital_mask.name',
    descKey: 'card.digital_mask.desc',
    rarity: 'common',
    icon: '🎭',
    gradient: ['#1f0f2e', '#2a1a3e'],
    category: 'hacker',
  },

  // ===== RARE (6) =====
  {
    id: 'quantum_processor',
    nameKey: 'card.quantum_processor.name',
    descKey: 'card.quantum_processor.desc',
    rarity: 'rare',
    icon: '⚛️',
    gradient: ['#0a1628', '#1a3a6e'],
    category: 'tech',
  },
  {
    id: 'hologram_mask',
    nameKey: 'card.hologram_mask.name',
    descKey: 'card.hologram_mask.desc',
    rarity: 'rare',
    icon: '👤',
    gradient: ['#1a0a3e', '#3a1a6e'],
    category: 'cyber',
  },
  {
    id: 'time_compass',
    nameKey: 'card.time_compass.name',
    descKey: 'card.time_compass.desc',
    rarity: 'rare',
    icon: '🧭',
    gradient: ['#1a2a0a', '#3a4a1a'],
    category: 'time',
  },
  {
    id: 'plasma_blade',
    nameKey: 'card.plasma_blade.name',
    descKey: 'card.plasma_blade.desc',
    rarity: 'rare',
    icon: '⚔️',
    gradient: ['#2a0a0a', '#4a1a1a'],
    category: 'cyber',
  },
  {
    id: 'ghost_protocol',
    nameKey: 'card.ghost_protocol.name',
    descKey: 'card.ghost_protocol.desc',
    rarity: 'rare',
    icon: '👻',
    gradient: ['#0a0a2a', '#1a1a4a'],
    category: 'hacker',
  },
  {
    id: 'chrono_shard',
    nameKey: 'card.chrono_shard.name',
    descKey: 'card.chrono_shard.desc',
    rarity: 'rare',
    icon: '💠',
    gradient: ['#0a2a2a', '#1a4a4a'],
    category: 'time',
  },

  // ===== EPIC (4) =====
  {
    id: 'darknet_key',
    nameKey: 'card.darknet_key.name',
    descKey: 'card.darknet_key.desc',
    rarity: 'epic',
    icon: '🗝️',
    gradient: ['#1a0030', '#4a0080'],
    category: 'hacker',
  },
  {
    id: 'artificial_mind',
    nameKey: 'card.artificial_mind.name',
    descKey: 'card.artificial_mind.desc',
    rarity: 'epic',
    icon: '🤖',
    gradient: ['#001030', '#003080'],
    category: 'cyber',
  },
  {
    id: 'time_gate',
    nameKey: 'card.time_gate.name',
    descKey: 'card.time_gate.desc',
    rarity: 'epic',
    icon: '🌀',
    gradient: ['#100030', '#300060'],
    category: 'time',
  },
  {
    id: 'zero_day',
    nameKey: 'card.zero_day.name',
    descKey: 'card.zero_day.desc',
    rarity: 'epic',
    icon: '💣',
    gradient: ['#300010', '#600020'],
    category: 'hacker',
  },

  // ===== LEGENDARY (2) =====
  {
    id: 'kronos_core',
    nameKey: 'card.kronos_core.name',
    descKey: 'card.kronos_core.desc',
    rarity: 'legendary',
    icon: '⏳',
    gradient: ['#2a1a00', '#6a4a00'],
    category: 'time',
  },
  {
    id: 'infinity_engine',
    nameKey: 'card.infinity_engine.name',
    descKey: 'card.infinity_engine.desc',
    rarity: 'legendary',
    icon: '♾️',
    gradient: ['#3a0a1a', '#8a1a3a'],
    category: 'tech',
  },
];

export default COLLECTIBLE_CARDS;

/** Get a random card weighted by rarity */
export function getRandomCard(): CollectibleCard {
  const roll = Math.random();
  let pool: CollectibleCard[];

  if (roll < 0.02) {
    // 2% legendary
    pool = COLLECTIBLE_CARDS.filter((c) => c.rarity === 'legendary');
  } else if (roll < 0.10) {
    // 8% epic
    pool = COLLECTIBLE_CARDS.filter((c) => c.rarity === 'epic');
  } else if (roll < 0.35) {
    // 25% rare
    pool = COLLECTIBLE_CARDS.filter((c) => c.rarity === 'rare');
  } else {
    // 65% common
    pool = COLLECTIBLE_CARDS.filter((c) => c.rarity === 'common');
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

/** Rarity colors for UI */
export const RARITY_COLORS: Record<string, string> = {
  common: '#6B6B80',
  rare: '#4A9EFF',
  epic: '#9D00FF',
  legendary: '#FFB800',
};

/** Rarity labels (i18n keys) */
export const RARITY_LABELS: Record<string, string> = {
  common: 'card.rarity.common',
  rare: 'card.rarity.rare',
  epic: 'card.rarity.epic',
  legendary: 'card.rarity.legendary',
};
