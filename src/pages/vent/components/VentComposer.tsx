import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { Card } from '../../../components/Card';
import { VENT_MAX_LENGTH, WRITING_PROMPTS } from '../../../constants/vent';
import { useAllTrades } from '../../../hooks/useTrades';
import { useCreateVentPost } from '../../../hooks/useVent';
import type { Mood } from '../../../types/vent';
import { ComposerField } from './ComposerField';
import { EmotionTagPicker } from './EmotionTagPicker';
import { MoodPicker } from './MoodPicker';
import { TradeLinkPicker, type TradeLink } from './TradeLinkPicker';
import { WritingPromptHint } from './WritingPromptHint';

const EMPTY_LINK: TradeLink = { tradeId: null, tradeDate: null };

export function VentComposer() {
  const { data: trades = [] } = useAllTrades();
  const createPost = useCreateVentPost();
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<Mood | null>(null);
  const [emotions, setEmotions] = useState<string[]>([]);
  const [link, setLink] = useState<TradeLink>(EMPTY_LINK);
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [promptIndex, setPromptIndex] = useState(0);

  const canSubmit = content.trim().length > 0 && mood !== null && !createPost.isPending;

  const resetForm = () => {
    setContent('');
    setMood(null);
    setEmotions([]);
    setLink(EMPTY_LINK);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit || mood === null) return;
    createPost.mutate(
      { content: content.trim(), mood, emotions, is_anonymous: isAnonymous, trade_id: link.tradeId, trade_date: link.tradeDate },
      { onSuccess: resetForm },
    );
  };

  return (
    <Card title="Viết ra điều bạn đang nghĩ">
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <WritingPromptHint prompt={WRITING_PROMPTS[promptIndex]} onNext={() => setPromptIndex((index) => (index + 1) % WRITING_PROMPTS.length)} />
          <textarea
            rows={5}
            className="input"
            maxLength={VENT_MAX_LENGTH}
            placeholder={WRITING_PROMPTS[promptIndex]}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            aria-label="Nội dung trải lòng"
          />
          <p className="text-right text-[11px] tabular-nums text-muted">
            {content.length}/{VENT_MAX_LENGTH}
          </p>
        </div>
        <ComposerField label="Tâm trạng lúc này">
          <MoodPicker value={mood} onChange={setMood} />
        </ComposerField>
        <ComposerField label="Cảm xúc (tuỳ chọn)">
          <EmotionTagPicker value={emotions} onChange={setEmotions} />
        </ComposerField>
        <ComposerField label="Gắn với lệnh hoặc ngày giao dịch (tuỳ chọn)">
          <TradeLinkPicker trades={trades} value={link} onChange={setLink} />
        </ComposerField>
        {createPost.error && <p className="text-sm text-loss">{createPost.error.message}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isAnonymous} onChange={(event) => setIsAnonymous(event.target.checked)} />
            Đăng ẩn danh
          </label>
          <button type="submit" className="btn-primary inline-flex items-center gap-1.5" disabled={!canSubmit}>
            <Send className="h-4 w-4" /> {createPost.isPending ? 'Đang đăng…' : 'Đăng'}
          </button>
        </div>
      </form>
    </Card>
  );
}
