import type { Subject } from '../types';

interface SubjectGridProps {
  subjects: Subject[];
  /** Exercise totals keyed by subject id. */
  countsBySubject: Record<string, number>;
}

/** "1 exercise" reads badly, so the label is spelled out per count. */
function formatCount(count: number): string {
  return `${count} ${count === 1 ? 'exercise' : 'exercises'}`;
}

export default function SubjectGrid({
  subjects,
  countsBySubject,
}: SubjectGridProps) {
  return (
    <section className="bc-section bc-subjects" id="subjects" aria-labelledby="subjects-title">
      <div className="bc-container">
        <div className="bc-subjects__head">
          <div>
            <span className="bc-eyebrow">What you can track</span>
            <h2 className="bc-section__title" id="subjects-title">
              One workspace for every exam on your list.
            </h2>
            <p className="bc-section__lead">
              Subjects stay separate so revision never mixes algorithms with
              tone pairs. Each one keeps its own notes, drills and schedule.
            </p>
          </div>

          <a className="bc-link bc-subjects__all" href="#knowledge">
            View all subjects
            <span className="bc-link__arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>

        <ul className="bc-subjects__grid">
          {subjects.map((subject, index) => (
            <li key={subject.id}>
              <a className="bc-subject-card" href={`#subject-${subject.id}`}>
                <span
                  className="bc-subject-card__accent"
                  style={{ backgroundColor: subject.accent }}
                  aria-hidden="true"
                />

                <span className="bc-subject-card__index">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <h3 className="bc-subject-card__name">{subject.name}</h3>
                <span className="bc-subject-card__name-zh">{subject.nameZh}</span>

                <p className="bc-subject-card__summary">{subject.summary}</p>

                <span className="bc-subject-card__footer">
                  <span className="bc-subject-card__count">
                    {formatCount(countsBySubject[subject.id] ?? 0)}
                  </span>
                  <span className="bc-subject-card__go">
                    Explore
                    <span aria-hidden="true">→</span>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
