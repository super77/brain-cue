import type { KnowledgePoint } from '../types';
import { requireUserId } from '../lib/auth';
import { getSupabaseClient } from '../lib/supabase';

/** Shape of a row in `public.knowledge_points`. */
interface KnowledgePointRow {
  id: string;
  user_id: string;
  subject_id: string;
  title: string;
  content: string;
  source: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
}

/** The editable part of a knowledge point; ids and timestamps are the database's job. */
export interface KnowledgePointInput {
  subjectId: string;
  title: string;
  content: string;
  source: string;
  tags: string[];
}

function toKnowledgePoint(row: KnowledgePointRow): KnowledgePoint {
  return {
    id: row.id,
    userId: row.user_id,
    subjectId: row.subject_id,
    title: row.title,
    content: row.content,
    source: row.source ?? '',
    tags: row.tags ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Newest notes first, which is the order the editor list expects. */
export async function listKnowledgePoints(): Promise<KnowledgePoint[]> {
  const { data, error } = await getSupabaseClient()
    .from('knowledge_points')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as KnowledgePointRow[]).map(toKnowledgePoint);
}

export async function createKnowledgePoint(
  input: KnowledgePointInput,
): Promise<KnowledgePoint> {
  const userId = await requireUserId();

  const { data, error } = await getSupabaseClient()
    .from('knowledge_points')
    .insert({
      user_id: userId,
      subject_id: input.subjectId,
      title: input.title,
      content: input.content,
      source: input.source,
      tags: input.tags,
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return toKnowledgePoint(data as KnowledgePointRow);
}

export async function updateKnowledgePoint(
  id: string,
  input: KnowledgePointInput,
): Promise<KnowledgePoint> {
  const { data, error } = await getSupabaseClient()
    .from('knowledge_points')
    .update({
      subject_id: input.subjectId,
      title: input.title,
      content: input.content,
      source: input.source,
      tags: input.tags,
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return toKnowledgePoint(data as KnowledgePointRow);
}

/** Rows are matched by id, and Row Level Security confines that to the owner. */
export async function deleteKnowledgePoint(id: string): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('knowledge_points')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}
