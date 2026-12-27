import type { KnowledgePoint, Subject } from '../types';

interface KnowledgeBaseProps {
  items: KnowledgePoint[];
  subjects: Subject[];
}

export default function KnowledgeBase({ items, subjects }: KnowledgeBaseProps) {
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
            Each note keeps its own tags and drills, so a rule learned once stays
            searchable instead of sinking to the bottom of a draft folder.
          </p>
        </div>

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

                <ul className="bc-knowledge__tags">
                  {item.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>

                <a className="bc-link bc-knowledge__link" href={`#note-${item.id}`}>
                  Open note
                  <span className="bc-link__arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
