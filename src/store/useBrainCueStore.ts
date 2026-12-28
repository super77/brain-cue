import { create } from 'zustand';
import type { Exercise, KnowledgePoint, ReviewStatus, Subject } from '../types';

interface BrainCueState {
  subjects: Subject[];
  knowledgePoints: KnowledgePoint[];
  exercises: Exercise[];

  setSubjects: (subjects: Subject[]) => void;
  addSubject: (subject: Subject) => void;
  updateSubject: (id: string, patch: Partial<Subject>) => void;
  removeSubject: (id: string) => void;

  setKnowledgePoints: (items: KnowledgePoint[]) => void;
  addKnowledgePoint: (item: KnowledgePoint) => void;
  updateKnowledgePoint: (id: string, patch: Partial<KnowledgePoint>) => void;
  removeKnowledgePoint: (id: string) => void;

  setExercises: (items: Exercise[]) => void;
  addExercise: (item: Exercise) => void;
  setExerciseStatus: (id: string, status: ReviewStatus) => void;
}

/** Replace one item in place, keeping array identity changes predictable. */
function patchById<T extends { id: string }>(
  items: T[],
  id: string,
  patch: Partial<T>,
): T[] {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

export const useBrainCueStore = create<BrainCueState>((set) => ({
  subjects: [],
  knowledgePoints: [],
  exercises: [],

  setSubjects: (subjects) => set({ subjects }),
  addSubject: (subject) =>
    set((state) => ({ subjects: [...state.subjects, subject] })),
  updateSubject: (id, patch) =>
    set((state) => ({ subjects: patchById(state.subjects, id, patch) })),
  /**
   * Mirrors the cascade in `schema.sql`: dropping a subject in the database
   * also drops its notes and drills, so the local copies go with it instead of
   * waiting for the next full reload.
   */
  removeSubject: (id) =>
    set((state) => ({
      subjects: state.subjects.filter((subject) => subject.id !== id),
      knowledgePoints: state.knowledgePoints.filter(
        (item) => item.subjectId !== id,
      ),
      exercises: state.exercises.filter((item) => item.subjectId !== id),
    })),

  setKnowledgePoints: (knowledgePoints) => set({ knowledgePoints }),
  addKnowledgePoint: (item) =>
    set((state) => ({ knowledgePoints: [...state.knowledgePoints, item] })),
  updateKnowledgePoint: (id, patch) =>
    set((state) => ({
      knowledgePoints: patchById(state.knowledgePoints, id, patch),
    })),
  removeKnowledgePoint: (id) =>
    set((state) => ({
      knowledgePoints: state.knowledgePoints.filter((item) => item.id !== id),
    })),

  setExercises: (exercises) => set({ exercises }),
  addExercise: (item) =>
    set((state) => ({ exercises: [...state.exercises, item] })),
  setExerciseStatus: (id, status) =>
    set((state) => ({
      exercises: patchById(state.exercises, id, {
        status,
        updatedAt: new Date().toISOString(),
      }),
    })),
}));

/** Items still waiting to be reviewed, earliest due date first. */
export function selectDueExercises(exercises: Exercise[]): Exercise[] {
  return exercises
    .filter((item) => item.status !== 'mastered')
    .sort((a, b) => (a.dueAt ?? '').localeCompare(b.dueAt ?? ''));
}

/** Count of exercises per subject id, used by the subject cards. */
export function selectExerciseCountBySubject(
  exercises: Exercise[],
): Record<string, number> {
  return exercises.reduce<Record<string, number>>((acc, item) => {
    acc[item.subjectId] = (acc[item.subjectId] ?? 0) + 1;
    return acc;
  }, {});
}
