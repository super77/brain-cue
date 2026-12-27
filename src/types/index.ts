/**
 * Domain types for BrainCue.
 *
 * Everything the app stores is scoped to the signed-in user; `userId` mirrors
 * `auth.uid()` in Supabase so Row Level Security policies can be a single line
 * per table.
 */

/** Review state of a single exercise or knowledge point. */
export type ReviewStatus = 'new' | 'learning' | 'review' | 'mastered';

/** Question shapes supported by the exercise editor. */
export type ExerciseKind =
  | 'single-choice'
  | 'cloze'
  | 'recite'
  | 'essay'
  | 'code';

/** A subject groups every item that belongs to one exam or one topic. */
export interface Subject {
  id: string;
  userId: string;
  /** English label, e.g. "Python", "IELTS", "Putonghua". */
  name: string;
  /** Chinese label shown underneath, e.g. "普通话水平测试". */
  nameZh: string;
  /** Short pitch shown on the subject card. */
  summary: string;
  /** CSS colour token used for the card accent bar. */
  accent: string;
  createdAt: string;
  updatedAt: string;
}

/** A note, rule or grammar point inside a subject. */
export interface KnowledgePoint {
  id: string;
  userId: string;
  subjectId: string;
  title: string;
  /** Markdown-ish plain text; the editor keeps it framework-free. */
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

/** A drillable item: question, answer and its review schedule. */
export interface Exercise {
  id: string;
  userId: string;
  subjectId: string;
  knowledgePointId: string | null;
  kind: ExerciseKind;
  question: string;
  answer: string;
  status: ReviewStatus;
  /** ISO date of the next review; null until the item has been answered. */
  dueAt: string | null;
  /** How many times the item has been reviewed. */
  reviewedCount: number;
  createdAt: string;
  updatedAt: string;
}

/** A headline figure shown in the workspace statistics band. */
export interface WorkspaceStat {
  value: string;
  label: string;
}

/** Minimal shape of the signed-in account. */
export interface AppUser {
  id: string;
  email: string | null;
}

/** Which of the two views the single page is showing. */
export type AppView = 'browse' | 'manage';
