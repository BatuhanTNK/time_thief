export interface GameInfo {
  id: string;
  translationKey: string;
  color: string;
  icon: string;
  imageUrl: string;
}

const GAMES: GameInfo[] = [
  {
    id: 'element-blocks',
    translationKey: 'game.element',
    color: '#39FF14',
    icon: '🧱',
    imageUrl: 'https://img.cdn.famobi.com/portal/html5games/images/tmp/ElementBlocksTeaser.jpg'
  },
  {
    id: 'smarty-bubbles',
    translationKey: 'game.bubbles',
    color: '#9D00FF',
    icon: '🫧',
    imageUrl: 'https://img.cdn.famobi.com/portal/html5games/images/tmp/SmartyBubbles20160620Teaser.jpg'
  },
  {
    id: '3d-free-kick',
    translationKey: 'game.freekick',
    color: '#00F0FF',
    icon: '⚽',
    imageUrl: 'https://img.cdn.famobi.com/portal/html5games/images/tmp/3dFreeKickTeaser.jpg'
  },
  {
    id: 'solitaire-classic',
    translationKey: 'game.solitaire',
    color: '#FF003C',
    icon: '🃏',
    imageUrl: 'https://img.cdn.famobi.com/portal/html5games/images/tmp/SolitaireClassicTeaser.jpg'
  },
  {
    id: 'classic-bowling',
    translationKey: 'game.bowling',
    color: '#FF00A0',
    icon: '🎳',
    imageUrl: 'https://img.cdn.famobi.com/portal/html5games/images/tmp/ClassicBowlingTeaser.jpg'
  },
  {
    id: 'jewelish',
    translationKey: 'game.jewelish',
    color: '#FFCC00',
    icon: '💎',
    imageUrl: 'https://img.cdn.famobi.com/portal/html5games/images/tmp/Jewelish_Teaser.jpg'
  },
  {
    id: 'jelly-collapse',
    translationKey: 'game.jelly',
    color: '#FF5722',
    icon: '🍬',
    imageUrl: 'https://img.cdn.famobi.com/portal/html5games/images/tmp/JellyCollapseTeaser.jpg'
  },
  {
    id: 'color-valley',
    translationKey: 'game.colorvalley',
    color: '#00FFCC',
    icon: '🌈',
    imageUrl: 'https://img.cdn.famobi.com/portal/html5games/images/tmp/CircleRushTeaser.jpg'
  },
  {
    id: 'fruit-break',
    translationKey: 'game.fruitbreak',
    color: '#E91E63',
    icon: '🍉',
    imageUrl: 'https://img.cdn.famobi.com/portal/html5games/images/tmp/FruitBreakTeaser.jpg'
  },
  {
    id: 'spect',
    translationKey: 'game.spect',
    color: '#8BC34A',
    icon: '🚀',
    imageUrl: 'https://img.cdn.famobi.com/portal/html5games/images/tmp/SpectTeaser.jpg'
  },
];

export default GAMES;

