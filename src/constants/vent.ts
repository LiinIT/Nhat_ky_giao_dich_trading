import type { BlockedTermCategory, Mood, TextColorTag } from '../types/vent';

export const VENT_MAX_LENGTH = 3000;
export const VENT_MAX_EMOTIONS = 6;
export const VENT_PAGE_SIZE = 30;
export const VENT_TRADE_CHOICES = 20;

export const MOODS: { value: Mood; emoji: string; label: string }[] = [
  { value: 1, emoji: '😫', label: 'Rất tệ' },
  { value: 2, emoji: '😟', label: 'Không ổn' },
  { value: 3, emoji: '😐', label: 'Bình thường' },
  { value: 4, emoji: '🙂', label: 'Ổn' },
  { value: 5, emoji: '😄', label: 'Rất tốt' },
];

export const EMOTION_TAGS = ['Sợ hãi', 'Tham lam', 'FOMO', 'Trả thù', 'Hối hận', 'Tự tin quá', 'Chán nản', 'Kiệt sức', 'Bình tĩnh', 'Biết ơn'];

export const WRITING_PROMPTS = [
  'Hôm nay điều gì làm bạn khó chịu nhất?',
  'Lệnh nào khiến bạn nghĩ đến nhiều nhất hôm nay? Vì sao?',
  'Nếu được làm lại phiên hôm nay, bạn sẽ làm khác điều gì?',
  'Lúc vào lệnh, bạn đang cảm thấy gì trong người?',
  'Bạn có phá quy tắc nào không? Điều gì đã đẩy bạn làm vậy?',
  'Một điều nhỏ bạn đã làm đúng hôm nay là gì?',
  'Bạn sẽ nói gì với một người bạn đang ở đúng hoàn cảnh của bạn?',
];

export const BLOCKED_TERM_CATEGORY_LABELS: Record<BlockedTermCategory, string> = {
  ib: 'IB / giới thiệu sàn',
  solicit: 'Kêu gọi',
  spam: 'Spam / quảng cáo',
  toxic: 'Chửi bới / xúc phạm',
};

export const BLOCKED_TERM_CATEGORIES = Object.keys(BLOCKED_TERM_CATEGORY_LABELS) as BlockedTermCategory[];

export const TEXT_COLORS: { tag: TextColorTag; label: string; textClass: string; swatchClass: string }[] = [
  { tag: 'red', label: 'Đỏ', textClass: 'text-loss', swatchClass: 'bg-loss' },
  { tag: 'yellow', label: 'Vàng', textClass: 'text-warn', swatchClass: 'bg-warn' },
  { tag: 'green', label: 'Xanh lá', textClass: 'text-profit', swatchClass: 'bg-profit' },
  { tag: 'purple', label: 'Tím', textClass: 'text-accent', swatchClass: 'bg-accent' },
  { tag: 'pink', label: 'Hồng', textClass: 'text-tertiary', swatchClass: 'bg-tertiary' },
  { tag: 'gray', label: 'Xám', textClass: 'text-muted', swatchClass: 'bg-muted' },
];

export const EMOJI_GROUPS: { label: string; icon: string; emojis: string[] }[] = [
  { label: 'Buồn / áp lực', icon: '😢', emojis: ['😭', '😢', '😞', '😔', '🥲', '😩', '😫', '😰', '😥', '😓', '😱', '🤯', '😵‍💫', '😵', '😶‍🌫️', '😴', '🥱', '🫠', '🥺', '💔'] },
  { label: 'Bực bội', icon: '😤', emojis: ['😤', '😡', '🤬', '😠', '😒', '🙄', '😬', '😑', '😐', '🤦', '🤷', '💢', '👎', '🙃'] },
  { label: 'Vui / biết ơn', icon: '😊', emojis: ['🙂', '😊', '😄', '😁', '😆', '😂', '🤣', '😇', '🤩', '🥳', '😌', '😎', '🥰', '😍', '🤗', '🫶', '🙏', '✨', '🎉', '🍀'] },
  { label: 'Động viên', icon: '💪', emojis: ['💪', '👊', '🤝', '👏', '🙌', '👍', '🫂', '❤️‍🩹', '🌱', '🌅', '🚀', '⭐', '🏅', '🏆', '🧭', '🔑', '🛡️', '🕯️'] },
  { label: 'Trái tim', icon: '❤️', emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🤍', '🖤', '🤎', '💖', '💗', '💓', '💞', '💕', '💘', '💝', '❣️', '💔'] },
  { label: 'Trading', icon: '📈', emojis: ['📈', '📉', '📊', '💹', '💸', '💰', '💵', '🪙', '🏦', '🎯', '🔥', '🧊', '🛑', '⚠️', '⏳', '⏰', '🎢', '🎲', '🐂', '🐻', '🐋', '🦈', '🚨', '🧠'] },
  { label: 'Thời tiết tâm trạng', icon: '🌧️', emojis: ['☀️', '🌤️', '⛅', '🌥️', '☁️', '🌧️', '⛈️', '🌩️', '🌪️', '🌫️', '🌈', '❄️', '🌊', '🌙', '⚡', '🌋'] },
  { label: 'Thư giãn', icon: '🧘', emojis: ['🧘', '☕', '🍵', '🍺', '🍜', '🍰', '🎧', '🎮', '📚', '🏃', '🚶', '🛌', '🏖️', '🏕️', '🌳', '🐶', '🐱', '🎣'] },
];
