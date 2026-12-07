import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';

const TABLE = 'course_progress';

export async function fetchLearnedConceptIds(): Promise<string[]> {
  log.d('[courseProgressService] fetchLearnedConceptIds');
  const { data, error } = await supabase.from(TABLE).select('concept_id');
  if (error) throw error;
  return (data as { concept_id: string }[]).map((row) => row.concept_id);
}

export async function markConceptsLearned(conceptIds: string[]): Promise<void> {
  if (!conceptIds.length) return;
  log.d(`[courseProgressService] markConceptsLearned count=${conceptIds.length}`);
  const rows = conceptIds.map((concept_id) => ({ concept_id }));
  const { error } = await supabase.from(TABLE).upsert(rows, { onConflict: 'user_id,concept_id', ignoreDuplicates: true });
  if (error) throw error;
}

export async function unmarkConceptLearned(conceptId: string): Promise<void> {
  log.d(`[courseProgressService] unmarkConceptLearned id=${conceptId}`);
  const { error } = await supabase.from(TABLE).delete().eq('concept_id', conceptId);
  if (error) throw error;
}
