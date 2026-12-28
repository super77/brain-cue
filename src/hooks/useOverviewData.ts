import { useEffect, useState } from 'react';
import type { Exercise, KnowledgePoint, Subject } from '../types';
import { isSupabaseConfigured } from '../lib/supabase';
import { readSessionUser, watchSessionUser } from '../lib/auth';
import { listSubjects } from '../data/subjectRepository';
import { listKnowledgePoints } from '../data/knowledgeRepository';
import { listExercises } from '../data/exerciseRepository';

/**
 * Why the overview has nothing to show. The copy differs per case, so the
 * sections can say "sign in" rather than "no data".
 */
export type OverviewStatus =
  | 'no-config'
  | 'signed-out'
  | 'loading'
  | 'ready'
  | 'error';

export interface OverviewData {
  status: OverviewStatus;
  subjects: Subject[];
  notes: KnowledgePoint[];
  exercises: Exercise[];
}

const EMPTY: Omit<OverviewData, 'status'> = {
  subjects: [],
  notes: [],
  exercises: [],
};

/**
 * Reads the three tables for whoever is signed in, and stays empty otherwise.
 * The overview is read-only; the manager owns every write.
 */
export function useOverviewData(): OverviewData {
  const [state, setState] = useState<OverviewData>({
    status: isSupabaseConfigured ? 'loading' : 'no-config',
    ...EMPTY,
  });

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let active = true;

    const load = async (signedIn: boolean) => {
      if (!signedIn) {
        if (active) {
          setState({ status: 'signed-out', ...EMPTY });
        }
        return;
      }

      if (active) {
        setState({ status: 'loading', ...EMPTY });
      }

      try {
        const [subjects, notes, exercises] = await Promise.all([
          listSubjects(),
          listKnowledgePoints(),
          listExercises(),
        ]);

        if (active) {
          setState({ status: 'ready', subjects, notes, exercises });
        }
      } catch {
        if (active) {
          setState({ status: 'error', ...EMPTY });
        }
      }
    };

    readSessionUser()
      .then((user) => {
        if (active) {
          void load(Boolean(user));
        }
      })
      .catch(() => {
        if (active) {
          setState({ status: 'error', ...EMPTY });
        }
      });

    const unsubscribe = watchSessionUser((user) => {
      if (active) {
        void load(Boolean(user));
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return state;
}
