import SiteHeader from './components/SiteHeader';
import './components/SiteHeader.css';

/**
 * App shell.
 *
 * Sections are added one at a time so each piece of the page keeps its own
 * commit; the shell only owns the vertical order of the page.
 */
export default function App() {
  return (
    <div className="bc-app" id="top">
      <SiteHeader />

      <main>
        <section className="bc-section bc-container">
          <span className="bc-eyebrow">BrainCue</span>
          <h1 className="bc-section__title">Personal learning workspace</h1>
          <p className="bc-section__lead">
            Knowledge points, exercises and review scheduling for programming,
            IELTS, Putonghua and civil service exams.
          </p>
        </section>
      </main>
    </div>
  );
}
