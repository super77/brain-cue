import { useCallback, useEffect, useMemo, useState } from 'react';
import type { KnowledgePoint } from '../types';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  readSessionUser,
  signOut,
  watchSessionUser,
  type SessionUser,
} from '../lib/auth';
import {
  createKnowledgePoint,
  deleteKnowledgePoint,
  listKnowledgePoints,
  updateKnowledgePoint as updateKnowledgePointRecord,
  type KnowledgePointInput,
} from '../data/knowledgeRepository';
import { listSubjects, seedStarterSubjects } from '../data/subjectRepository';
import {
  countExercisesByKnowledgePoint,
  createExercises,
  type NewExerciseInput,
} from '../data/exerciseRepository';
import { useBrainCueStore } from '../store/useBrainCueStore';
import type { GeneratedExercise } from '../lib/exerciseGenerator';
import SetupNotice from './manage/SetupNotice';
import KnowledgeList from './manage/KnowledgeList';
import KnowledgeEditor from './manage/KnowledgeEditor';
import ExerciseDraftPanel from './manage/ExerciseDraftPanel';
import { EMPTY_DRAFT, parseTags, type KnowledgeDraft } from './manage/draft';
import './ManageView.css';

interface Notice {
  tone: 'info' | 'success' | 'error';
  text: string;
}

interface ManageViewProps {
  /** Sends the visitor to the stand-alone sign-in screen. */
  onRequestSignIn: () => void;
}

export default function ManageView({ onRequestSignIn }: ManageViewProps) {
  const {
    subjects,
    knowledgePoints,
    setSubjects,
    setKnowledgePoints,
    addKnowledgePoint,
    updateKnowledgePoint,
    removeKnowledgePoint,
  } = useBrainCueStore();

  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<KnowledgeDraft>(EMPTY_DRAFT);
  const [drillBusy, setDrillBusy] = useState(false);
  const [drillCounts, setDrillCounts] = useState<Record<string, number>>({});

  const selected = useMemo(
    () => knowledgePoints.find((item) => item.id === selectedId) ?? null,
    [knowledgePoints, selectedId],
  );

  /** Tags from the other notes, used as the wrong options of a choice drill. */
  const otherTags = useMemo(() => {
    const pool = new Set<string>();
    for (const item of knowledgePoints) {
      if (item.id === selectedId) {
        continue;
      }
      for (const tag of item.tags) {
        pool.add(tag);
      }
    }
    return [...pool];
  }, [knowledgePoints, selectedId]);

  /** Loads both tables for the signed-in user. */
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [subjectRows, pointRows, countRows] = await Promise.all([
        listSubjects(),
        listKnowledgePoints(),
        countExercisesByKnowledgePoint(),
      ]);
      setSubjects(subjectRows);
      setKnowledgePoints(pointRows);
      setDrillCounts(countRows);
      setDraft((current) =>
        current.subjectId === '' && subjectRows.length > 0
          ? { ...current, subjectId: subjectRows[0].id }
          : current,
      );
    } catch (error) {
      setNotice({ tone: 'error', text: '读取数据失败：' + describe(error) });
    } finally {
      setLoading(false);
    }
  }, [setSubjects, setKnowledgePoints]);

  // Session: read once, then follow sign-in and sign-out events.
  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let active = true;

    readSessionUser()
      .then((sessionUser) => {
        if (active) {
          setUser(sessionUser);
        }
      })
      .catch(() => {
        if (active) {
          setNotice({ tone: 'error', text: '无法读取登录状态，请检查网络。' });
        }
      });

    const unsubscribe = watchSessionUser((sessionUser) => {
      if (active) {
        setUser(sessionUser);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Data: reload whenever the account changes.
  useEffect(() => {
    if (!user) {
      setSelectedId(null);
      setDraft(EMPTY_DRAFT);
      return;
    }

    void refresh();
  }, [user, refresh]);

  function selectPoint(item: KnowledgePoint) {
    setSelectedId(item.id);
    setDraft({
      subjectId: item.subjectId,
      title: item.title,
      content: item.content,
      tagsText: item.tags.join(', '),
    });
    setNotice(null);
  }

  function startNew() {
    setSelectedId(null);
    setDraft({ ...EMPTY_DRAFT, subjectId: subjects[0]?.id ?? '' });
    setNotice(null);
  }

  async function handleSave() {
    const input: KnowledgePointInput = {
      subjectId: draft.subjectId,
      title: draft.title.trim(),
      content: draft.content.trim(),
      tags: parseTags(draft.tagsText),
    };

    if (input.subjectId === '') {
      setNotice({ tone: 'error', text: '先选一个科目。' });
      return;
    }

    if (input.title === '') {
      setNotice({ tone: 'error', text: '标题不能为空。' });
      return;
    }

    setBusy(true);
    try {
      if (selectedId) {
        const saved = await updateKnowledgePointRecord(selectedId, input);
        updateKnowledgePoint(saved.id, saved);
        setNotice({ tone: 'success', text: '已保存修改。' });
      } else {
        const created = await createKnowledgePoint(input);
        addKnowledgePoint(created);
        setSelectedId(created.id);
        setNotice({ tone: 'success', text: '已新建知识点。' });
      }
    } catch (error) {
      setNotice({ tone: 'error', text: '保存失败：' + describe(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!selected || !selectedId) {
      return;
    }

    const confirmed = window.confirm(`删除「${selected.title}」？此操作不可撤销。`);
    if (!confirmed) {
      return;
    }

    setBusy(true);
    try {
      await deleteKnowledgePoint(selectedId);
      removeKnowledgePoint(selectedId);
      startNew();
      setNotice({ tone: 'success', text: '已删除。' });
    } catch (error) {
      setNotice({ tone: 'error', text: '删除失败：' + describe(error) });
    } finally {
      setBusy(false);
    }
  }

  /** Turns the ticks in the drill preview into rows in `public.exercises`. */
  async function handleCommitDrills(items: GeneratedExercise[]) {
    if (!selected) {
      return;
    }

    const rows: NewExerciseInput[] = items.map((item) => ({
      subjectId: selected.subjectId,
      knowledgePointId: selected.id,
      kind: item.kind,
      question: item.question,
      answer: item.answer,
      source: 'rule',
      difficulty: item.difficulty,
    }));

    setDrillBusy(true);
    try {
      const saved = await createExercises(rows);
      setDrillCounts((current) => ({
        ...current,
        [selected.id]: (current[selected.id] ?? 0) + saved.length,
      }));
      setNotice({ tone: 'success', text: `已加入 ${saved.length} 道题。` });
    } finally {
      setDrillBusy(false);
    }
  }

  async function handleSeedSubjects() {    setBusy(true);
    try {
      const seeded = await seedStarterSubjects();
      setSubjects(seeded);
      setDraft((current) => ({
        ...current,
        subjectId: current.subjectId || (seeded[0]?.id ?? ''),
      }));
      setNotice({ tone: 'success', text: '已写入四个示例科目。' });
    } catch (error) {
      setNotice({ tone: 'error', text: '写入科目失败：' + describe(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    try {
      await signOut();
      setNotice({ tone: 'info', text: '已退出登录。' });
    } catch (error) {
      setNotice({ tone: 'error', text: '退出失败：' + describe(error) });
    }
  }

  return (
    <main className="bc-manage" id="manage">
      <div className="bc-container">
        <header className="bc-manage__head">
          <span className="bc-eyebrow">Knowledge base</span>
          <h1 className="bc-manage__title">Manage what you file.</h1>
          <p className="bc-manage__lead">
            Every note belongs to a subject and carries its own tags. Edits are
            written straight to your Supabase project, and Row Level Security
            keeps other accounts out.
          </p>
        </header>

        {notice ? (
          <p className={`bc-manage__notice bc-manage__notice--${notice.tone}`} role="status">
            {notice.text}
          </p>
        ) : null}

        {!isSupabaseConfigured ? (
          <SetupNotice />
        ) : !user ? (
          <section className="bc-manage__gate" aria-label="Sign in required">
            <span className="bc-eyebrow">Account</span>
            <h2>先登录，再管理笔记。</h2>
            <p>
              登录后只会读到、改到你自己的科目与知识点，别人看不到。登录入口在顶栏的
              Sign in，也可以从这里直接过去。
            </p>
            <div className="bc-manage__form-actions">
              <button
                className="bc-btn bc-btn--primary"
                type="button"
                onClick={onRequestSignIn}
              >
                去登录
              </button>
            </div>
          </section>
        ) : (
          <section className="bc-manage__workspace" aria-label="Knowledge base manager">
            <div className="bc-manage__account">
              <span>{user.email ?? user.id}</span>
              <button
                type="button"
                className="bc-manage__link"
                onClick={handleSignOut}
              >
                退出登录
              </button>
            </div>

            <div className="bc-manage__grid">
              <KnowledgeList
                items={knowledgePoints}
                subjects={subjects}
                selectedId={selectedId}
                loading={loading}
                drillCounts={drillCounts}
                onSelect={selectPoint}
                onNew={startNew}
              />

              <KnowledgeEditor
                draft={draft}
                subjects={subjects}
                mode={selectedId ? 'edit' : 'new'}
                busy={busy}
                onChange={setDraft}
                onSave={handleSave}
                onDelete={handleDelete}
                onNew={startNew}
                onSeedSubjects={handleSeedSubjects}
              />
            </div>

            {selected ? (
              <ExerciseDraftPanel
                point={selected}
                otherTags={otherTags}
                busy={drillBusy}
                onCommit={handleCommitDrills}
              />
            ) : null}
          </section>
        )}
      </div>
    </main>
  );
}

/**
 * Turns an unknown throwable into a readable sentence, with a hint for the two
 * Postgres failures a freshly created project runs into: a table the API roles
 * were never granted (42501) and a row that belongs to someone else (RLS).
 */
function describe(error: unknown): string {
  const message = error instanceof Error ? error.message : '未知错误';

  if (/permission denied for table/i.test(message)) {
    return `${message} —— 数据库还没把表权限授给登录角色，重跑 supabase/schema.sql 里的 Privileges 段就行。`;
  }

  if (/row-level security/i.test(message)) {
    return `${message} —— 这一行不属于当前账号，或者还没登录。`;
  }

  return message;
}
