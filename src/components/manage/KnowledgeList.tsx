import type { KnowledgePoint, Subject } from '../../types';

interface KnowledgeListProps {
  items: KnowledgePoint[];
  subjects: Subject[];
  selectedId: string | null;
  loading: boolean;
  /** Drill count per note id, so a note that already has drills is obvious. */
  drillCounts: Record<string, number>;
  onSelect: (item: KnowledgePoint) => void;
  onNew: () => void;
}

/** "27 Dec" — the same short date the review queue uses, without a library. */
function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
  });
}

/** Left column of the manager: every note, grouped by nothing, newest first. */
export default function KnowledgeList({
  items,
  subjects,
  selectedId,
  loading,
  drillCounts,
  onSelect,
  onNew,
}: KnowledgeListProps) {
  const subjectName = (id: string): string =>
    subjects.find((subject) => subject.id === id)?.name ?? '未归档';

  return (
    <section className="bc-manage__list" aria-label="Knowledge points">
      <header className="bc-manage__list-head">
        <div>
          <span className="bc-eyebrow">Filed notes</span>
          <h2 className="bc-manage__list-title">{items.length} 条知识点</h2>
        </div>
        <button className="bc-btn bc-btn--primary" type="button" onClick={onNew}>
          新建
        </button>
      </header>

      {loading ? <p className="bc-manage__empty">读取中…</p> : null}

      {!loading && items.length === 0 ? (
        <p className="bc-manage__empty">
          还没有知识点。点「新建」写下第一条，比如一个 Python 语法点或一句雅思长难句。
        </p>
      ) : null}

      <ul className="bc-manage__list-items">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={
                item.id === selectedId
                  ? 'bc-manage__item bc-manage__item--active'
                  : 'bc-manage__item'
              }
              onClick={() => onSelect(item)}
              aria-current={item.id === selectedId}
            >
              <span className="bc-manage__item-subject">
                {subjectName(item.subjectId)}
              </span>
              <span className="bc-manage__item-title">{item.title}</span>
              <span className="bc-manage__item-meta">
                {item.tags.length > 0 ? item.tags.join(' · ') : '无标签'} ·{' '}
                {formatDate(item.updatedAt)}
              </span>
              {drillCounts[item.id] ? (
                <span className="bc-manage__item-drills">
                  {drillCounts[item.id]} 题
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
