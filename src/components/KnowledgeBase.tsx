import type { KnowledgePoint, Subject } from '../types';

interface KnowledgeBaseProps {
  items: KnowledgePoint[];
  subjects: Subject[];
  /** Shown instead of the grid when there is nothing to list. */
  hint: string;
}

export default function KnowledgeBase({
  items,
  subjects,
  hint,
}: KnowledgeBaseProps) {
  return (
    <section
      className="bc-section bc-knowledge"
      id="knowledge"
      aria-labelledby="knowledge-title"
    >
      <div className="bc-container">
        <div className="bc-knowledge__head">
          <span className="bc-eyebrow">Knowledge base</span>
          <h2 className="bc-section__title" id="knowledge-title">
            Notes written the day you met them.
          </h2>
          <p className="bc-section__lead">
            A rule learned once stays findable instead of sinking to the bottom of
            a draft folder.
          </p>
        </div>

        {items.length === 0 ? (
          <p className="bc-section__hint">{hint}</p>
        ) : (
          <ul className="bc-knowledge__grid">
            {items.map((item) => {
              const subject = subjects.find((s) => s.id === item.subjectId);
              return (
                <li key={item.id} className="bc-knowledge__card">
                  <span className="bc-knowledge__subject">
                    {subject?.name ?? 'Unfiled'}
                  </span>

                  <h3 className="bc-knowledge__title">{item.title}</h3>
                  <p className="bc-knowledge__content">{item.content}</p>

                  {item.source ? (
                    <p className="bc-knowledge__source">{item.source}</p>
                  ) : null}

                  <ul className="bc-knowledge__tags">
                    {item.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
