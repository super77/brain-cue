import type { Exercise, ExerciseKind, ExerciseSource } from '../types';
import { requireUserId } from '../lib/auth';
import { getSupabaseClient } from '../lib/supabase';

/** Shape of a row in `public.exercises`. */
interface ExerciseRow {
  id: string;
  user_id: string;
  subject_id: string;
  knowledge_point_id: string | null;
  kind: ExerciseKind;
  question: string;
  answer: string;
  status: Exercise['status'];
  due_at: string | null;
  reviewed_count: number;
  source: ExerciseSource;
  difficulty: number;
  created_at: string;
  updated_at: string;
}

/** A drill that is not in the database yet. */
export interface NewExerciseInput {
  subjectId: string;
  knowledgePointId: string;
  kind: ExerciseKind;
  question: string;
  answer: string;
  source: ExerciseSource;
  difficulty: number;
}

function toExercise(row: ExerciseRow): Exercise {
  return {
    id: row.id,
    userId: row.user_id,
    subjectId: row.subject_id,
    knowledgePointId: row.knowledge_point_id,
    kind: row.kind,
    question: row.question,
    answer: row.answer,
    status: row.status,
    dueAt: row.due_at,
    reviewedCount: row.reviewed_count,
    source: row.source,
    difficulty: row.difficulty,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Today as `YYYY-MM-DD` in the browser's own time zone.
 *
 * `toISOString()` alone would ship the UTC date, which is tomorrow for anyone
 * east of Greenwich after 08:00 — a drill added on Sunday night would land in
 * Monday's queue.
 */
function todayIso(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

/** Every drill of the signed-in account, earliest due date first. */
export async function listExercises(): Promise<Exercise[]> {
  const { data, error } = await getSupabaseClient()
    .from('exercises')
    .select('*')
    .order('due_at', { ascending: true, nullsFirst: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as ExerciseRow[]).map(toExercise);
}

/** Drills attached to one note, newest first. */
export async function listExercisesForKnowledgePoint(
  knowledgePointId: string,
): Promise<Exercise[]> {
  const { data, error } = await getSupabaseClient()
    .from('exercises')
    .select('*')
    .eq('knowledge_point_id', knowledgePointId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as ExerciseRow[]).map(toExercise);
}

/** How many drills each note already has, for the list badges. */
export async function countExercisesByKnowledgePoint(): Promise<
  Record<string, number>
> {
  const { data, error } = await getSupabaseClient()
    .from('exercises')
    .select('knowledge_point_id');

  if (error) {
    throw new Error(error.message);
  }

  const counts: Record<string, number> = {};
  for (const row of data as { knowledge_point_id: string | null }[]) {
    if (row.knowledge_point_id) {
      counts[row.knowledge_point_id] =
        (counts[row.knowledge_point_id] ?? 0) + 1;
    }
  }

  return counts;
}

/**
 * Inserts generated drills in one round trip.
 *
 * New drills start as `new` and due today, so they show up in the review queue
 * immediately instead of waiting for a scheduler that does not exist yet.
 */
export async function createExercises(
  inputs: NewExerciseInput[],
): Promise<Exercise[]> {
  if (inputs.length === 0) {
    return [];
  }

  const userId = await requireUserId();
  const dueAt = todayIso();

  const { data, error } = await getSupabaseClient()
    .from('exercises')
    .insert(
      inputs.map((input) => ({
        user_id: userId,
        subject_id: input.subjectId,
        knowledge_point_id: input.knowledgePointId,
        kind: input.kind,
        question: input.question,
        answer: input.answer,
        status: 'new',
        due_at: dueAt,
        reviewed_count: 0,
        source: input.source,
        difficulty: input.difficulty,
      })),
    )
    .select('*');

  if (error) {
    throw new Error(error.message);
  }

  return (data as ExerciseRow[]).map(toExercise);
}
