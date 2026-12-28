import { useCallback, useEffect, useMemo, useState } from 'react';
import type { KnowledgePoint, Subject } from '../types';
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
import {
  createSubject,
  deleteSubject,
  listSubjects,
  seedStarterSubjects,
  updateSubject as updateSubjectRecord,
  type SubjectInput,
} from '../data/subjectRepository';
import {
  countExercisesByKnowledgePoint,
  createExercises,
  type NewExerciseInput,
} from '../data/exerciseRepository';
import { useBrainCueStore } from '../store/useBrainCueStore';
import type { GeneratedExercise } from '../lib/exerciseGenerator';
import SetupNotice from './manage/SetupNotice';
import SubjectStrip from './manage/SubjectStrip';
import KnowledgeList from './manage/KnowledgeList';
import KnowledgeEditor from './manage/KnowledgeEditor';
import ExerciseDraftPanel from './manage/ExerciseDraftPanel';
import { EMPTY_DRAFT, parseTags, type KnowledgeDraft } from './manage/draft';
import {
  EMPTY_SUBJECT_DRAFT,
  draftFromSubject,
  validateSubjectDraft,
  type SubjectDraft,
} from './manage/subjectDraft';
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
    addSubject,
    updateSubject,
    removeSubject,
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
  const [subjectDraft, setSubjectDraft] = useState<SubjectDraft | null>(null);
  const [subjectBusy, setSubjectBusy] = useState(false);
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

  /** Notes filed under each subject, counted for the chips in the strip. */
  const pointCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of knowledgePoints) {
      counts[item.subjectId] = (counts[item.subjectId] ?? 0) + 1;
    }
    return counts;
  }, [knowledgePoints]);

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

  function startNewSubject() {
    setSubjectDraft({ ...EMPTY_SUBJECT_DRAFT });
    setNotice(null);
  }

  function editSubject(subject: Subject) {
    setSubjectDraft(draftFromSubject(subject));
    setNotice(null);
  }

  async function handleSaveSubject() {
    if (!subjectDraft) {
      return;
    }

    const invalid = validateSubjectDraft(subjectDraft);
    if (invalid) {
      setNotice({ tone: 'error', text: invalid });
      return;
    }

    const input: SubjectInput = {
      name: subjectDraft.name.trim(),
      nameZh: subjectDraft.nameZh.trim(),
      summary: subjectDraft.summary.trim(),
      accent: subjectDraft.accent,
    };

    setSubjectBusy(true);
    try {
      if (subjectDraft.id) {
        const saved = await updateSubjectRecord(subjectDraft.id, input);
        updateSubject(saved.id, saved);
        setNotice({ tone: 'success', text: '已保存科目修改。' });
      } else {
        const created = await createSubject(input);
        addSubject(created);
        setDraft((current) => ({
          ...current,
          subjectId: current.subjectId || created.id,
        }));
        setNotice({ tone: 'success', text: `已新建科目「${created.name}」。` });
      }
      setSubjectDraft(null);
    } catch (error) {
      setNotice({ tone: 'error', text: '保存科目失败：' + describe(error) });
    } finally {
      setSubjectBusy(false);
    }
  }

  async function handleDeleteSubject() {
    const subjectId = subjectDraft?.id;
    const subject = subjects.find((item) => item.id === subjectId);

    if (!subjectId || !subject) {
      return;
    }

    // The database cascades, so spell out what goes with the subject first.
    const notes = knowledgePoints.filter((item) => item.subjectId === subjectId);
    const drills = notes.reduce(
      (total, item) => total + (drillCounts[item.id] ?? 0),
      0,
    );

    const consequence =
      notes.length === 0
        ? '这个科目下还没有笔记。'
        : `它下面的 ${notes.length} 条笔记${drills > 0 ? `和 ${drills} 道题` : ''}会一起删掉。`;

    const confirmed = window.confirm(
      `删除科目「${subject.name}」？${consequence}此操作不可撤销。`,
    );
    if (!confirmed) {
      return;
    }

    setSubjectBusy(true);
    try {
      await deleteSubject(subjectId);
      removeSubject(subjectId);
      setSubjectDraft(null);

      // Anything that pointed at the deleted row moves to a live subject.
      const remaining = subjects.filter((item) => item.id !== subjectId);
      setSelectedId(null);
      setDraft({ ...EMPTY_DRAFT, subjectId: remaining[0]?.id ?? '' });
      setNotice({ tone: 'success', text: `已删除科目「${subject.name}」。` });
    } catch (error) {
      setNotice({ tone: 'error', text: '删除科目失败：' + describe(error) });
    } finally {
      setSubjectBusy(false);
    }
  }

  async function handleSignOut() {    try {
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

            <SubjectStrip
              subjects={subjects}
              pointCounts={pointCounts}
              draft={subjectDraft}
              busy={subjectBusy}
              onNew={startNewSubject}
              onEdit={editSubject}
              onChange={setSubjectDraft}
              onCancel={() => setSubjectDraft(null)}
              onSave={handleSaveSubject}
              onDelete={handleDeleteSubject}
            />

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
