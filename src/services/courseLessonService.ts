import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';

const TABLE = 'course_lessons';

export type LessonStepKind = 'completed' | 'quiz';

export interface LessonStep {
  conceptId: string;
  kind: LessonStepKind;
}

export async function fetchLessonSteps(): Promise<LessonStep[]> {
  log.d('[courseLessonService] fetchLessonSteps');
  const { data, error } = await supabase.from(TABLE).select('concept_id, kind');
  if (error) throw error;
  return (data as { concept_id: string; kind: LessonStepKind }[]).map((row) => ({ conceptId: row.concept_id, kind: row.kind }));
}

export async function saveLessonStep({ conceptId, kind }: LessonStep): Promise<void> {
  log.d(`[courseLessonService] saveLessonStep id=${conceptId} kind=${kind}`);
  const { error } = await supabase
    .from(TABLE)
    .upsert({ concept_id: conceptId, kind }, { onConflict: 'user_id,concept_id,kind', ignoreDuplicates: true });
  if (error) throw error;
}
