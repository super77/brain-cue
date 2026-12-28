import type { Exercise } from '../types';

interface HeroProps {
  /** Items due today, already sorted by the page. */
  dueToday: Exercise[];
  subjectCount: number;
  /** False while nobody is signed in, so the figures read as "not known yet". */
  countsKnown: boolean;
}

export default function Hero({
  dueToday,
  subjectCount,
  countsKnown,
}: HeroProps) {
  const figure = (value: number) =>
    countsKnown ? String(value).padStart(2, '0') : '—';

  return (
    <section className="bc-hero" aria-labelledby="hero-title">
      <div className="bc-hero__wash" aria-hidden="true" />

      <div className="bc-container bc-hero__inner">
        <span className="bc-eyebrow bc-eyebrow--invert">
          Personal learning workspace
        </span>

        <h1 className="bc-hero__title" id="hero-title">
          Be on the frontier of what you&apos;re learning.
        </h1>

        <p className="bc-hero__lead">
          Notes, drills and review dates in one place — fifteen focused minutes
          is enough to move an exam forward.
        </p>

        <div className="bc-hero__actions">
          <a className="bc-btn bc-btn--primary" href="#review">
            Open review queue
          </a>
          <a className="bc-hero__link" href="#knowledge">
            Browse notes
            <span aria-hidden="true">→</span>
          </a>
        </div>

        <dl className="bc-hero__meta">
          <div>
            <dt>Subjects</dt>
            <dd>{figure(subjectCount)}</dd>
          </div>
          <div>
            <dt>Due today</dt>
            <dd>{figure(dueToday.length)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
