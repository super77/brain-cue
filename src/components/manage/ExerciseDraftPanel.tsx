import { useEffect, useMemo, useState } from 'react';
import type { KnowledgePoint } from '../../types';
import {
  generateExercises,
  type GeneratedExercise,
} from '../../lib/exerciseGenerator';

const KIND_LABELS: Record<string, string> = {
  recite: '复述',
  cloze: '挖空',
  'single-choice': '单选',
  essay: '问答',
  code: '代码',
};

const RULE_HINTS: Record<GeneratedExercise['rule'], string> = {
  recall: '来自正文',
  cloze: '空白处是正文里的关键词',
  choice: '用你的其他标签做干扰项',
};

interface ExerciseDraftPanelProps {
  point: KnowledgePoint;
  otherTags: string[];
  busy: boolean;
  onCommit: (items: GeneratedExercise[]) => Promise<void>;
}

/**
 * Previews the drills that can be derived from one note and lets the owner drop
 * the ones that are not worth practising before they reach the database.
 */
export default function ExerciseDraftPanel({
  point,
  otherTags,
  busy,
  onCommit,
}: ExerciseDraftPanelProps) {
  const drafts = useMemo(
    () => generateExercises(point, { otherTags }),
    [point, otherTags],
  );

  const [kept, setKept] = useState<boolean[]>(() => drafts.map(() => true));
  const [error, setError] = useState<string | null>(null);

  // A different note means a different set, so the ticks start over.
  useEffect(() => {
    setKept(drafts.map(() => true));
    setError(null);
  }, [drafts]);

  const keptCount = kept.filter(Boolean).length;

  function toggle(index: number) {
    setKept((current) =>
      current.map((value, position) => (position === index ? !value : value)),
    );
  }

  async function handleCommit() {
    const chosen = drafts.filter((_, index) => kept[index]);
    if (chosen.length === 0) {
      return;
    }

    setError(null);
    try {
      await onCommit(chosen);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '写入失败');
    }
  }

  if (drafts.length === 0) {
    return (
      <section className="bc-drills" aria-label="Generated exercises">
        <h2 className="bc-drills__title">Derive drills</h2>
        <p className="bc-drills__empty">
          这条笔记还太薄：补上正文（最好带上引号里的关键词）或给它加标签，再来出题。
        </p>
      </section>
    );
  }

  return (
    <section className="bc-drills" aria-label="Generated exercises">
      <div className="bc-drills__head">
        <div>
          <h2 className="bc-drills__title">Derive drills</h2>
          <p className="bc-drills__lead">
            规则生成，不调用任何模型：够快、免费，也不会把笔记发出去。
          </p>
        </div>
        <span className="bc-drills__count">{keptCount} / {drafts.length} 题</span>
      </div>

      <ul className="bc-drills__list">
        {drafts.map((draft, index) => (
          <li
            key={`${draft.rule}-${index}`}
            className={`bc-drills__item${kept[index] ? '' : ' is-dropped'}`}
          >
            <label className="bc-drills__pick">
              <input
                type="checkbox"
                checked={kept[index]}
                onChange={() => toggle(index)}
              />
              <span className="bc-drills__kind">
                {KIND_LABELS[draft.kind] ?? draft.kind}
              </span>
              <span className="bc-drills__level">L{draft.difficulty}</span>
            </label>
            <p className="bc-drills__question">{draft.question}</p>
            <p className="bc-drills__answer">答案：{draft.answer}</p>
            <p className="bc-drills__rule">{RULE_HINTS[draft.rule]}</p>
          </li>
        ))}
      </ul>

      {error ? (
        <p className="bc-drills__error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="bc-drills__actions">
        <button
          type="button"
          className="bc-btn bc-btn--primary"
          disabled={busy || keptCount === 0}
          onClick={handleCommit}
        >
          {busy ? '写入中…' : `加入复习队列（${keptCount}）`}
        </button>
        <p className="bc-drills__note">
          写入后状态为 new、到期日为今天，会立刻出现在 Review queue 里。
        </p>
      </div>
    </section>
  );
}
