import type { Subject } from '../../types';
import type { KnowledgeDraft } from './draft';

interface KnowledgeEditorProps {
  draft: KnowledgeDraft;
  subjects: Subject[];
  mode: 'new' | 'edit';
  busy: boolean;
  onChange: (draft: KnowledgeDraft) => void;
  onSave: () => void;
  onDelete: () => void;
  onNew: () => void;
}

/**
 * Right column of the manager: one form for both creating and editing.
 * Nothing is written until the user presses save, so a half-typed note never
 * leaves the page.
 */
export default function KnowledgeEditor({
  draft,
  subjects,
  mode,
  busy,
  onChange,
  onSave,
  onDelete,
  onNew,
}: KnowledgeEditorProps) {
  const patch = (part: Partial<KnowledgeDraft>) =>
    onChange({ ...draft, ...part });

  return (
    <section className="bc-manage__editor" aria-label="Knowledge point editor">
      <header className="bc-manage__editor-head">
        <div>
          <span className="bc-eyebrow">
            {mode === 'edit' ? 'Editing' : 'New note'}
          </span>
          <h2 className="bc-manage__editor-title">
            {mode === 'edit' ? draft.title || '未命名' : '写一条新的知识点'}
          </h2>
        </div>
        <button className="bc-manage__link" type="button" onClick={onNew}>
          清空重写
        </button>
      </header>

      {subjects.length === 0 ? (
        <p className="bc-manage__empty">
          还没有科目。知识点必须挂在科目下，先在上方的「科目」带里新增一个。
        </p>
      ) : null}

      <form
        className="bc-manage__fields"
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
      >
        <div className="bc-field">
          <label className="bc-field__label" htmlFor="bc-subject">
            科目
          </label>
          <select
            id="bc-subject"
            className="bc-input"
            value={draft.subjectId}
            onChange={(event) => patch({ subjectId: event.target.value })}
            disabled={subjects.length === 0}
          >
            <option value="">选择科目…</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name} · {subject.nameZh}
              </option>
            ))}
          </select>
        </div>

        <div className="bc-field">
          <label className="bc-field__label" htmlFor="bc-title">
            标题
          </label>
          <input
            id="bc-title"
            className="bc-input"
            type="text"
            placeholder="例如：可变默认参数只求值一次"
            value={draft.title}
            onChange={(event) => patch({ title: event.target.value })}
          />
        </div>

        <div className="bc-field">
          <label className="bc-field__label" htmlFor="bc-content">
            正文
          </label>
          <textarea
            id="bc-content"
            className="bc-input bc-manage__textarea"
            placeholder="规则、例子、易错点。纯文本即可。"
            value={draft.content}
            onChange={(event) => patch({ content: event.target.value })}
          />
        </div>

        <div className="bc-field">
          <label className="bc-field__label" htmlFor="bc-source">
            出处
          </label>
          <input
            id="bc-source"
            className="bc-input"
            type="text"
            placeholder="教材第 42 页 · 某篇文章标题 · 链接"
            value={draft.source}
            onChange={(event) => patch({ source: event.target.value })}
          />
          <span className="bc-field__hint">
            下次回来看时能顺着它找回原文。可留空。
          </span>
        </div>

        <div className="bc-field">
          <label className="bc-field__label" htmlFor="bc-tags">
            标签
          </label>
          <input
            id="bc-tags"
            className="bc-input"
            type="text"
            placeholder="python, 默认参数, 陷阱"
            value={draft.tagsText}
            onChange={(event) => patch({ tagsText: event.target.value })}
          />
          <span className="bc-field__hint">用逗号分隔，保存时自动拆成多个标签。</span>
        </div>

        <div className="bc-manage__editor-actions">
          {mode === 'edit' ? (
            <button
              className="bc-manage__danger"
              type="button"
              onClick={onDelete}
              disabled={busy}
            >
              删除这条
            </button>
          ) : null}

          <button className="bc-btn bc-btn--primary" type="submit" disabled={busy}>
            {busy ? '保存中…' : mode === 'edit' ? '保存修改' : '创建知识点'}
          </button>
        </div>
      </form>
    </section>
  );
}
