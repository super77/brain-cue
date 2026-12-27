import type { Exercise, ReviewStatus, Subject } from '../types';

interface ReviewQueueProps {
  items: Exercise[];
  subjects: Subject[];
}

const STATUS_LABEL: Record<ReviewStatus, string> = {
  new: 'New',
  learning: 'Learning',
  review: 'Due',
  mastered: 'Mastered',
};

/** Formats an ISO date as "27 Dec" without pulling in a date library. */
function formatDue(dueAt: string | null): string {
  if (!dueAt) {
    return 'Unscheduled';
  }
  const date = new Date(`${dueAt}T00:00:00`);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
  });
}

export default function ReviewQueue({ items, subjects }: ReviewQueueProps) {
  return (
    <section
      className="bc-section bc-review"
      id="review"
      aria-labelledby="review-title"
    >
      <div className="bc-container">
        <div className="bc-review__head">
          <div>
            <span className="bc-eyebrow">Review schedule</span>
            <h2 className="bc-section__title" id="review-title">
              Picked up where you left off.
            </h2>
            <p className="bc-section__lead">
              Everything below is overdue or due in the next few days. Clear the
              list, then the next dates are set automatically.
            </p>
          </div>

          <a className="bc-link bc-review__all" href="#knowledge">
            Full queue
            <span className="bc-link__arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>

        <ul className="bc-review__list">
          {items.map((item) => {
            const subject = subjects.find((s) => s.id === item.subjectId);
            return (
              <li key={item.id}>
                <a className="bc-review__row" href={`#exercise-${item.id}`}>
                  <span className="bc-review__kind">{item.kind}</span>

                  <span className="bc-review__body">
                    <span className="bc-review__question">{item.question}</span>
                    <span className="bc-review__meta">
                      {subject?.name ?? 'Unfiled'} ·{' '}
                      {subject?.nameZh ?? '—'} · due {formatDue(item.dueAt)}
                    </span>
                  </span>

                  <span
                    className={`bc-review__status bc-review__status--${item.status}`}
                  >
                    {STATUS_LABEL[item.status]}
                  </span>

                  <span className="bc-review__arrow" aria-hidden="true">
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
