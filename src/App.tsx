import SiteHeader from './components/SiteHeader';
import Hero from './components/Hero';
import { EXERCISES } from './data/demoContent';
import { selectDueExercises } from './store/useBrainCueStore';
import './components/SiteHeader.css';
import './components/Hero.css';

/**
 * App shell.
 *
 * Sections are added one at a time so each piece of the page keeps its own
 * commit; the shell only owns the vertical order of the page.
 */
export default function App() {
  const today = new Date().toISOString().slice(0, 10);
  const dueToday = selectDueExercises(EXERCISES).filter(
    (item) => (item.dueAt ?? '') <= today,
  );

  return (
    <div className="bc-app" id="top">
      <SiteHeader />

      <main>
        <Hero dueToday={dueToday} />
      </main>
    </div>
  );
}
