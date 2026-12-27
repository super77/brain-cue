import type { Exercise } from '../types';
import { SUBJECTS } from '../data/demoContent';

interface HeroProps {
  /** Items due today, already sorted by the page. */
  dueToday: Exercise[];
}

const PREVIEW_LIMIT = 3;

export default function Hero({ dueToday }: HeroProps) {
  const preview = dueToday.slice(0, PREVIEW_LIMIT);

  return (
    <section className="bc-hero" aria-labelledby="hero-title">
      <div className="bc-hero__wash" aria-hidden="true" />

      <div className="bc-container bc-hero__inner">
        <div className="bc-hero__copy">
          <span className="bc-eyebrow bc-eyebrow--invert">
            Personal learning workspace
          </span>

          <h1 className="bc-hero__title" id="hero-title">
            Be on the frontier of what you&apos;re learning.
          </h1>

          <p className="bc-hero__lead">
            Knowledge points, exercises and review dates in one place — so a
            fifteen-minute gap still moves an exam forward.
          </p>

          <div className="bc-hero__actions">
            <a className="bc-btn bc-btn--primary" href="#review">
              Open review queue
            </a>
            <a className="bc-btn bc-btn--ghost" href="#subjects">
              Explore subjects
            </a>
          </div>

          <dl className="bc-hero__meta">
            <div>
              <dt>Subjects</dt>
              <dd>{String(SUBJECTS.length).padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Due today</dt>
              <dd>{String(dueToday.length).padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Review streak</dt>
              <dd>12 days</dd>
            </div>
          </dl>
        </div>

        <aside className="bc-hero__panel" aria-label="Today's preview">
          <div className="bc-hero__panel-head">
            <span>Due today</span>
            <span className="bc-hero__panel-count">{preview.length}</span>
          </div>

          <ul className="bc-hero__panel-list">
            {preview.map((item) => {
              const subject = SUBJECTS.find((s) => s.id === item.subjectId);
              return (
                <li key={item.id}>
                  <span className="bc-hero__panel-kind">{item.kind}</span>
                  <span className="bc-hero__panel-question">{item.question}</span>
                  <span className="bc-hero__panel-subject">
                    {subject?.name ?? 'Unfiled'}
                  </span>
                </li>
              );
            })}
          </ul>

          <a className="bc-hero__panel-cta" href="#review">
            Start a 15-minute session
            <span aria-hidden="true">→</span>
          </a>
        </aside>
      </div>
    </section>
  );
}
