import type { Subject } from '../types';
import { SUBJECTS } from './demoContent';
import { requireUserId } from '../lib/auth';
import { getSupabaseClient } from '../lib/supabase';

/** Shape of a row in `public.subjects`. */
interface SubjectRow {
  id: string;
  user_id: string;
  name: string;
  name_zh: string;
  summary: string;
  accent: string;
  created_at: string;
  updated_at: string;
}

function toSubject(row: SubjectRow): Subject {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    nameZh: row.name_zh,
    summary: row.summary,
    accent: row.accent,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** All subjects visible to the current user, alphabetical by English name. */
export async function listSubjects(): Promise<Subject[]> {
  const { data, error } = await getSupabaseClient()
    .from('subjects')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data as SubjectRow[]).map(toSubject);
}

/**
 * Creates the four starter subjects when the account has none yet.
 *
 * Knowledge points need a subject to belong to, so a brand-new account has to
 * start somewhere; this is the only place the demo copy is written to the
 * database, and it only ever runs while the table is empty.
 */
export async function seedStarterSubjects(): Promise<Subject[]> {
  const existing = await listSubjects();
  if (existing.length > 0) {
    return existing;
  }

  const userId = await requireUserId();
  const rows = SUBJECTS.map((subject) => ({
    user_id: userId,
    name: subject.name,
    name_zh: subject.nameZh,
    summary: subject.summary,
    accent: subject.accent,
  }));

  const { data, error } = await getSupabaseClient()
    .from('subjects')
    .insert(rows)
    .select('*');

  if (error) {
    throw new Error(error.message);
  }

  return (data as SubjectRow[]).map(toSubject);
}
