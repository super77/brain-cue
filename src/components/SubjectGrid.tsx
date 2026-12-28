import type { Subject } from '../types';

interface SubjectGridProps {
  subjects: Subject[];
  /** Exercise totals keyed by subject id. */
  countsBySubject: Record<string, number>;
  /** Shown instead of the grid when there is nothing to list. */
  hint: string;
  /** Today as `YYYY-MM-DD`, so every countdown is measured from one date. */
  today: string;
}

/** "1 exercise" reads badly, so the label is spelled out per count. */
function formatCount(count: number): string {
  return `${count} ${count === 1 ? 'exercise' : 'exercises'}`;
}

/** Whole days from today to the exam date; negative once the exam has passed. */
function daysUntil(examDate: string, today: string): number {
  const target = Date.parse(`${examDate}T00:00:00`);
  const base = Date.parse(`${today}T00:00:00`);
  return Math.round((target - base) / 86_400_000);
}

/**
 * The big figure plus the words that keep it readable: "12 天后考试" reads
 * wrong for tomorrow (1 is fine, but 0 is not), so the edge cases get words.
 */
function countdown(
  examDate: string,
  today: string,
): { value: string; note: string; past: boolean } {
  const days = daysUntil(examDate, today);

  if (days > 1) {
    return { value: String(days), note: '天后考试', past: false };
  }

  if (days === 1) {
    return { value: '明天', note: '考试', past: false };
  }

  if (days === 0) {
    return { value: '今天', note: '考试', past: false };
  }

  return { value: String(-days), note: '天前已考完', past: true };
}

/** `2027-03-15` → `2027/03/15 周一`. */
function formatExamDate(examDate: string): string {
  const weekday = new Date(`${examDate}T00:00:00`).toLocaleDateString('zh-CN', {
    weekday: 'short',
  });
  return `${examDate.replace(/-/g, '/')} ${weekday}`;
}

export default function SubjectGrid({
  subjects,
  countsBySubject,
  hint,
  today,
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
              Each subject keeps its own notes, drills and schedule.
            </p>
          </div>
        </div>

        {subjects.length === 0 ? (
          <p className="bc-section__hint">{hint}</p>
        ) : (
          <ul className="bc-subjects__grid">
            {subjects.map((subject, index) => {
              const exam = subject.examDate
                ? countdown(subject.examDate, today)
                : null;

              return (
                <li key={subject.id}>
                  <div className="bc-subject-card">
                    <span
                      className="bc-subject-card__accent"
                      style={{ backgroundColor: subject.accent }}
                      aria-hidden="true"
                    />

                    <span className="bc-subject-card__index">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <h3 className="bc-subject-card__name">{subject.name}</h3>
                    <span className="bc-subject-card__name-zh">
                      {subject.nameZh}
                    </span>

                    {exam ? (
                      <div
                        className={
                          exam.past
                            ? 'bc-subject-card__exam bc-subject-card__exam--past'
                            : 'bc-subject-card__exam'
                        }
                      >
                        <span
                          className="bc-subject-card__countdown"
                          style={exam.past ? undefined : { color: subject.accent }}
                        >
                          {exam.value}
                          <small>{exam.note}</small>
                        </span>
                        <span className="bc-subject-card__exam-date">
                          考试日 {formatExamDate(subject.examDate as string)}
                        </span>
                      </div>
                    ) : null}

                    <p className="bc-subject-card__summary">{subject.summary}</p>

                    <span className="bc-subject-card__count">
                      {formatCount(countsBySubject[subject.id] ?? 0)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
