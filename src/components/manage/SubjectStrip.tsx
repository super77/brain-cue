import type { Subject } from '../../types';
import { ACCENT_OPTIONS, type SubjectDraft } from './subjectDraft';

interface SubjectStripProps {
  subjects: Subject[];
  /** Notes filed under each subject, so an empty subject is easy to spot. */
  pointCounts: Record<string, number>;
  /** `null` closes the form; otherwise it edits `id` (or creates when null). */
  draft: SubjectDraft | null;
  busy: boolean;
  onNew: () => void;
  onEdit: (subject: Subject) => void;
  onChange: (draft: SubjectDraft) => void;
  onCancel: () => void;
  onSave: () => void;
  onDelete: () => void;
}

/**
 * Top band of the manager: one chip per subject, and the edit form that opens
 * under it. Subjects come first in reading order because every note hangs off
 * one of them.
 */
export default function SubjectStrip({
  subjects,
  pointCounts,
  draft,
  busy,
  onNew,
  onEdit,
  onChange,
  onCancel,
  onSave,
  onDelete,
}: SubjectStripProps) {
  const patch = (part: Partial<SubjectDraft>) => {
    if (draft) {
      onChange({ ...draft, ...part });
    }
  };

  return (
    <section className="bc-subjects" aria-label="Subjects">
      <header className="bc-subjects__head">
        <div>
          <span className="bc-eyebrow">Subjects</span>
          <h2 className="bc-subjects__title">科目</h2>
        </div>
        <button
          className="bc-btn bc-btn--primary"
          type="button"
          onClick={onNew}
          disabled={busy}
        >
          新增科目
        </button>
      </header>

      {subjects.length === 0 ? (
        <p className="bc-manage__empty">
          还没有科目。知识点必须挂在科目下，先新增一个，或者用右侧的「写入四个示例科目」起步。
        </p>
      ) : (
        <ul className="bc-subjects__list">
          {subjects.map((subject) => (
            <li key={subject.id}>
              <button
                type="button"
                className={
                  draft?.id === subject.id
                    ? 'bc-subjects__chip bc-subjects__chip--active'
                    : 'bc-subjects__chip'
                }
                onClick={() => onEdit(subject)}
                aria-pressed={draft?.id === subject.id}
              >
                <span
                  className="bc-subjects__bar"
                  style={{ backgroundColor: subject.accent }}
                  aria-hidden="true"
                />
                <span className="bc-subjects__name">{subject.name}</span>
                <span className="bc-subjects__zh">
                  {subject.nameZh || '未填中文名'}
                </span>
                <span className="bc-subjects__count">
                  {pointCounts[subject.id] ?? 0} 条笔记
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {draft ? (
        <form
          className="bc-subjects__form"
          aria-label={draft.id ? 'Edit subject' : 'New subject'}
          onSubmit={(event) => {
            event.preventDefault();
            onSave();
          }}
        >
          <div className="bc-subjects__row">
            <label className="bc-field">
              <span className="bc-field__label">英文名</span>
              <input
                className="bc-input"
                type="text"
                placeholder="Python"
                value={draft.name}
                onChange={(event) => patch({ name: event.target.value })}
                autoFocus
              />
            </label>

            <label className="bc-field">
              <span className="bc-field__label">中文名</span>
              <input
                className="bc-input"
                type="text"
                placeholder="编程基础"
                value={draft.nameZh}
                onChange={(event) => patch({ nameZh: event.target.value })}
              />
            </label>
          </div>

          <div className="bc-subjects__row">
            <label className="bc-field">
              <span className="bc-field__label">摘要</span>
              <input
                className="bc-input"
                type="text"
                placeholder="一句话说明这个科目装什么内容"
                value={draft.summary}
                onChange={(event) => patch({ summary: event.target.value })}
              />
            </label>

            <label className="bc-field">
              <span className="bc-field__label">考试日期</span>
              <input
                className="bc-input"
                type="date"
                value={draft.examDate}
                onChange={(event) => patch({ examDate: event.target.value })}
              />
              <span className="bc-field__hint">
                留空表示还没定；定了卡片上才显示倒计时。
              </span>
            </label>
          </div>

          <div className="bc-field">
            <span className="bc-field__label">强调色</span>
            <div className="bc-subjects__swatches" role="group" aria-label="强调色">
              {ACCENT_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={
                    draft.accent === option.value
                      ? 'bc-subjects__swatch bc-subjects__swatch--on'
                      : 'bc-subjects__swatch'
                  }
                  style={{ backgroundColor: option.value }}
                  aria-label={option.label}
                  aria-pressed={draft.accent === option.value}
                  onClick={() => patch({ accent: option.value })}
                />
              ))}
            </div>
          </div>

          <div className="bc-subjects__actions">
            {draft.id ? (
              <button
                className="bc-manage__danger"
                type="button"
                onClick={onDelete}
                disabled={busy}
              >
                删除科目
              </button>
            ) : null}

            <button
              className="bc-manage__link"
              type="button"
              onClick={onCancel}
              disabled={busy}
            >
              取消
            </button>

            <button
              className="bc-btn bc-btn--primary"
              type="submit"
              disabled={busy}
            >
              {busy ? '保存中…' : draft.id ? '保存修改' : '创建科目'}
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
