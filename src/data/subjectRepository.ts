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

/** The editable part of a subject; ids and timestamps are the database's job. */
export interface SubjectInput {
  name: string;
  nameZh: string;
  summary: string;
  accent: string;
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

export async function createSubject(input: SubjectInput): Promise<Subject> {
  const userId = await requireUserId();

  const { data, error } = await getSupabaseClient()
    .from('subjects')
    .insert({
      user_id: userId,
      name: input.name,
      name_zh: input.nameZh,
      summary: input.summary,
      accent: input.accent,
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return toSubject(data as SubjectRow);
}

export async function updateSubject(
  id: string,
  input: SubjectInput,
): Promise<Subject> {
  const { data, error } = await getSupabaseClient()
    .from('subjects')
    .update({
      name: input.name,
      name_zh: input.nameZh,
      summary: input.summary,
      accent: input.accent,
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return toSubject(data as SubjectRow);
}

/**
 * Removes a subject. The foreign keys in `schema.sql` cascade, so every note
 * and drill filed under it goes in the same statement — the caller has to ask
 * the user first.
 */
export async function deleteSubject(id: string): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('subjects')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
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
