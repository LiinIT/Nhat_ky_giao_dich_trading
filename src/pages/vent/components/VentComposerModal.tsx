import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { Modal } from '../../../components/Modal';
import { WRITING_PROMPTS } from '../../../constants/vent';
import { useAllTrades } from '../../../hooks/useTrades';
import { useCreateVentPost } from '../../../hooks/useVent';
import type { VentDraft } from '../../../hooks/useVentDraft';
import { stripRichText } from '../../../utils/richText';
import { ComposerField } from './ComposerField';
import { EmotionTagPicker } from './EmotionTagPicker';
import { MoodPicker } from './MoodPicker';
import { RichTextEditor } from './RichTextEditor';
import { TradeLinkPicker } from './TradeLinkPicker';
import { WritingPromptHint } from './WritingPromptHint';
import { i18n } from '../../../i18n';

const FORM_ID = 'vent-composer-form';

interface VentComposerModalProps {
  draft: VentDraft;
  onChange: (patch: Partial<VentDraft>) => void;
  onPosted: () => void;
  onClose: () => void;
}

export function VentComposerModal({ draft, onChange, onPosted, onClose }: VentComposerModalProps) {
  const { data: trades = [] } = useAllTrades();
  const createPost = useCreateVentPost();
  const [promptIndex, setPromptIndex] = useState(0);
  const canSubmit = stripRichText(draft.content).trim().length > 0 && draft.mood !== null && !createPost.isPending;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit || draft.mood === null) return;
    createPost.mutate(
      {
        content: draft.content.trim(),
        mood: draft.mood,
        emotions: draft.emotions,
        is_anonymous: draft.isAnonymous,
        trade_id: draft.tradeId,
        trade_date: draft.tradeDate,
      },
      { onSuccess: onPosted },
    );
  };

  const footer = (
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={draft.isAnonymous} onChange={(event) => onChange({ isAnonymous: event.target.checked })} />
        {i18n.t('social.postAnonymously')}
      </label>
      <button type="submit" form={FORM_ID} className="btn-primary inline-flex items-center gap-1.5" disabled={!canSubmit}>
        <Send className="h-4 w-4" /> {createPost.isPending ? i18n.t('social.posting') : i18n.t('social.post')}
      </button>
    </div>
  );

  return (
    <Modal title={i18n.t('social.writeWhatMind')} onClose={onClose} footer={footer} wide>
      <form id={FORM_ID} onSubmit={submit} className="space-y-4">
        <WritingPromptHint prompt={WRITING_PROMPTS[promptIndex]} onNext={() => setPromptIndex((index) => (index + 1) % WRITING_PROMPTS.length)} />
        <RichTextEditor value={draft.content} placeholder={WRITING_PROMPTS[promptIndex]} onChange={(content) => onChange({ content })} />
        <ComposerField label={i18n.t('social.moodRightNow')}>
          <MoodPicker value={draft.mood} onChange={(mood) => onChange({ mood })} />
        </ComposerField>
        <ComposerField label={i18n.t('social.emotionsOptional')}>
          <EmotionTagPicker value={draft.emotions} onChange={(emotions) => onChange({ emotions })} />
        </ComposerField>
        <ComposerField label={i18n.t('social.linkTradeTradingDay')}>
          <TradeLinkPicker
            trades={trades}
            value={{ tradeId: draft.tradeId, tradeDate: draft.tradeDate }}
            onChange={(link) => onChange({ tradeId: link.tradeId, tradeDate: link.tradeDate })}
          />
        </ComposerField>
        {createPost.error && <p className="text-sm text-loss">{createPost.error.message}</p>}
      </form>
    </Modal>
  );
}
