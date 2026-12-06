// Lưu kết quả Claude Code vào Supabase và cập nhật trạng thái yêu cầu.
// Dùng: node scripts/save-ai-analysis.mjs running|success|failure
import { createAdminClient, log } from './lib/supabaseAdmin.mjs';

const mode = process.argv[2];
const requestId = process.env.REQUEST_ID || null;
const supabase = createAdminClient();

async function setRequestStatus(status, fields = {}) {
  if (!requestId) return;
  const { error } = await supabase
    .from('analysis_requests')
    .update({ status, updated_at: new Date().toISOString(), ...fields })
    .eq('id', requestId);
  if (error) log.w(`[save-ai-analysis] status update failed`, error);
}

async function saveSuccess() {
  const result = JSON.parse(process.env.ANALYSIS_JSON || '{}');
  if (!result.market) throw new Error('Claude không trả về structured output hợp lệ');

  const evaluations = Array.isArray(result.news_evaluations) ? result.news_evaluations : [];
  let reviewed = 0;
  for (const evaluation of evaluations) {
    const { error } = await supabase
      .from('news_items')
      .update({ ai_bias: evaluation.bias, ai_assets: evaluation.assets, ai_summary: evaluation.summary })
      .eq('id', evaluation.id);
    if (error) log.w(`[save-ai-analysis] news update failed id=${evaluation.id}`, error);
    else reviewed += 1;
  }

  const { market } = result;
  const { data, error } = await supabase
    .from('market_analyses')
    .insert({
      trigger: requestId ? 'manual' : 'schedule',
      headline: market.headline,
      overview: market.overview,
      sentiment: market.sentiment,
      assets: market.assets,
      risks: market.risks,
      upcoming: market.upcoming,
      news_reviewed: reviewed,
    })
    .select('id')
    .single();
  if (error) throw error;

  await setRequestStatus('done', { analysis_id: data.id });
  log.i(`[save-ai-analysis] saved analysis=${data.id} news_reviewed=${reviewed}`);
}

try {
  if (mode === 'running') await setRequestStatus('running');
  else if (mode === 'failure') await setRequestStatus('failed', { error: 'Workflow thất bại — xem log GitHub Actions' });
  else if (mode === 'success') await saveSuccess();
  else throw new Error(`Unknown mode: ${mode}`);
} catch (error) {
  log.e('[save-ai-analysis] failed', error);
  await setRequestStatus('failed', { error: error instanceof Error ? error.message : String(error) });
  process.exit(1);
}
