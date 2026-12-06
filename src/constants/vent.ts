import type { BlockedTermCategory, Mood, TextColorTag } from '../types/vent';
import { i18n } from '../i18n';

export const VENT_MAX_LENGTH = 3000;
export const VENT_MAX_EMOTIONS = 6;
export const VENT_PAGE_SIZE = 30;
export const VENT_TRADE_CHOICES = 20;

export const MOODS: { value: Mood; emoji: string; label: string }[] = [
  { value: 1, emoji: '😫', label: i18n.t('social.veryBad') },
  { value: 2, emoji: '😟', label: i18n.t('social.notOkay') },
  { value: 3, emoji: '😐', label: i18n.t('social.okayIsh') },
  { value: 4, emoji: '🙂', label: i18n.t('social.fine') },
  { value: 5, emoji: '😄', label: i18n.t('social.great') },
];

export const EMOTION_TAGS = ['Sợ hãi', 'Tham lam', 'FOMO', 'Trả thù', 'Hối hận', 'Tự tin quá', 'Chán nản', 'Kiệt sức', 'Bình tĩnh', 'Biết ơn'];

export const WRITING_PROMPTS = [
  i18n.t('social.whatBotheredMostToday'),
  i18n.t('social.whichTradeDidThink'),
  i18n.t('social.ifCouldRedoToday'),
  i18n.t('social.howDidFeelInside'),
  i18n.t('social.didBreakAnyRule'),
  i18n.t('social.whatOneSmallThing'),
  i18n.t('social.whatWouldTellFriend'),
];

export const BLOCKED_TERM_CATEGORY_LABELS: Record<BlockedTermCategory, string> = {
  ib: i18n.t('social.ibBrokerReferral'),
  solicit: i18n.t('social.solicitation'),
  spam: i18n.t('social.spamAdvertising'),
  toxic: i18n.t('social.insultsAbuse'),
};

export const BLOCKED_TERM_CATEGORIES = Object.keys(BLOCKED_TERM_CATEGORY_LABELS) as BlockedTermCategory[];

export const TEXT_COLORS: { tag: TextColorTag; label: string; textClass: string; swatchClass: string }[] = [
  { tag: 'red', label: i18n.t('social.red'), textClass: 'text-loss', swatchClass: 'bg-loss' },
  { tag: 'yellow', label: i18n.t('social.yellow'), textClass: 'text-warn', swatchClass: 'bg-warn' },
  { tag: 'green', label: i18n.t('social.green'), textClass: 'text-profit', swatchClass: 'bg-profit' },
  { tag: 'purple', label: i18n.t('social.purple'), textClass: 'text-accent', swatchClass: 'bg-accent' },
  { tag: 'pink', label: i18n.t('social.pink'), textClass: 'text-tertiary', swatchClass: 'bg-tertiary' },
  { tag: 'gray', label: i18n.t('social.gray'), textClass: 'text-muted', swatchClass: 'bg-muted' },
];

export const EMOJI_GROUPS: { label: string; icon: string; emojis: string[] }[] = [
  { label: i18n.t('social.sadStressed'), icon: '😢', emojis: ['😭', '😢', '😞', '😔', '🥲', '😩', '😫', '😰', '😥', '😓', '😱', '🤯', '😵‍💫', '😵', '😶‍🌫️', '😴', '🥱', '🫠', '🥺', '💔'] },
  { label: i18n.t('social.annoyed'), icon: '😤', emojis: ['😤', '😡', '🤬', '😠', '😒', '🙄', '😬', '😑', '😐', '🤦', '🤷', '💢', '👎', '🙃'] },
  { label: i18n.t('social.happyGrateful'), icon: '😊', emojis: ['🙂', '😊', '😄', '😁', '😆', '😂', '🤣', '😇', '🤩', '🥳', '😌', '😎', '🥰', '😍', '🤗', '🫶', '🙏', '✨', '🎉', '🍀'] },
  { label: i18n.t('social.encouragement'), icon: '💪', emojis: ['💪', '👊', '🤝', '👏', '🙌', '👍', '🫂', '❤️‍🩹', '🌱', '🌅', '🚀', '⭐', '🏅', '🏆', '🧭', '🔑', '🛡️', '🕯️'] },
  { label: i18n.t('social.hearts'), icon: '❤️', emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🤍', '🖤', '🤎', '💖', '💗', '💓', '💞', '💕', '💘', '💝', '❣️', '💔'] },
  { label: 'Trading', icon: '📈', emojis: ['📈', '📉', '📊', '💹', '💸', '💰', '💵', '🪙', '🏦', '🎯', '🔥', '🧊', '🛑', '⚠️', '⏳', '⏰', '🎢', '🎲', '🐂', '🐻', '🐋', '🦈', '🚨', '🧠'] },
  { label: i18n.t('social.moodWeather'), icon: '🌧️', emojis: ['☀️', '🌤️', '⛅', '🌥️', '☁️', '🌧️', '⛈️', '🌩️', '🌪️', '🌫️', '🌈', '❄️', '🌊', '🌙', '⚡', '🌋'] },
  { label: i18n.t('social.relaxing'), icon: '🧘', emojis: ['🧘', '☕', '🍵', '🍺', '🍜', '🍰', '🎧', '🎮', '📚', '🏃', '🚶', '🛌', '🏖️', '🏕️', '🌳', '🐶', '🐱', '🎣'] },
];
