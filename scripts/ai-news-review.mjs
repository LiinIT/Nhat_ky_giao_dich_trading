// Đánh giá tin bằng Claude. Chỉ chạy khi có secret ANTHROPIC_API_KEY.
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';

const MODEL = process.env.AI_MODEL || 'claude-opus-5-5';
const MAX_ITEMS_PER_RUN = 25;
const LOOKBACK_MS = 48 * 60 * 60_000;
const MAX_TOKENS = 16000;

const EvaluationSchema = z.object({
  evaluations: z.array(
    z.object({
      id: z.string(),
      bias: z.enum(['bullish', 'bearish', 'neutral']),
      assets: z.array(z.string()),
      summary: z.string(),
    }),
  ),
});

const SYSTEM_PROMPT = `Bạn là chuyên viên phân tích thị trường cho trader (forex, vàng, crypto, chứng khoán Việt Nam).
Với mỗi tin, trả về:
- bias: tác động ngắn hạn (1-3 ngày) lên tài sản chịu ảnh hưởng chính — bullish, bearish hoặc neutral. Chọn neutral khi tin không rõ tác động.
- assets: 1-3 mã tài sản bị ảnh hưởng rõ nhất (vd XAUUSD, EURUSD, DXY, BTCUSDT, VNINDEX, mã cổ phiếu). Mảng rỗng nếu không có.
- summary: 1 câu tiếng Việt, tối đa 30 từ, giải thích lý do.
Với sự kiện lịch kinh tế (chưa có số liệu thực tế), đánh giá kịch bản nếu số liệu ra đúng dự báo so với kỳ trước.
Đây là thông tin tham khảo, không phải lời khuyên đầu tư. Giữ nguyên id của từng tin.`;

function describeItem(item) {
  if (item.kind === 'event') {
    return `[${item.id}] SỰ KIỆN ${item.currency} (${item.impact}): ${item.title} — dự báo ${item.data?.forecast || '?'}, kỳ trước ${item.data?.previous || '?'}`;
  }
  return `[${item.id}] TIN (${item.source}): ${item.title}${item.summary ? ` — ${item.summary}` : ''}`;
}

export async function reviewNewsWithAi(supabase, log) {
  if (!process.env.ANTHROPIC_API_KEY) {
    log.i('[ai-news] ANTHROPIC_API_KEY not set, skipping');
    return;
  }
  const since = new Date(Date.now() - LOOKBACK_MS).toISOString();
  const { data: items, error } = await supabase
    .from('news_items')
    .select('id, kind, source, title, summary, currency, impact, data')
    .is('ai_bias', null)
    .in('kind', ['article', 'event'])
    .gte('published_at', since)
    .order('published_at', { ascending: false })
    .limit(MAX_ITEMS_PER_RUN);
  if (error) throw error;
  if (!items.length) {
    log.i('[ai-news] nothing new to review');
    return;
  }

  const client = new Anthropic();
  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: betaZodOutputFormat(EvaluationSchema) },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: items.map(describeItem).join('\n') }],
  });

  if (response.stop_reason === 'refusal') {
    log.w(`[ai-news] model refused: ${response.stop_details?.category ?? 'unknown'}`);
    return;
  }
  const evaluations = response.parsed_output?.evaluations ?? [];
  const validIds = new Set(items.map((item) => item.id));
  const updates = evaluations.filter((evaluation) => validIds.has(evaluation.id));

  for (const evaluation of updates) {
    const { error: updateError } = await supabase
      .from('news_items')
      .update({ ai_bias: evaluation.bias, ai_assets: evaluation.assets, ai_summary: evaluation.summary })
      .eq('id', evaluation.id);
    if (updateError) log.w(`[ai-news] update failed id=${evaluation.id}`, updateError);
  }
  log.i(
    `[ai-news] reviewed ${updates.length}/${items.length} items, tokens in=${response.usage.input_tokens} out=${response.usage.output_tokens}`,
  );
}
