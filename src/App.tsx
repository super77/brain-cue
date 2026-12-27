import SiteHeader from './components/SiteHeader';
import Hero from './components/Hero';
import SubjectGrid from './components/SubjectGrid';
import ReviewQueue from './components/ReviewQueue';
import KnowledgeBase from './components/KnowledgeBase';
import { EXERCISES, KNOWLEDGE_POINTS, SUBJECTS } from './data/demoContent';
import {
  selectDueExercises,
  selectExerciseCountBySubject,
} from './store/useBrainCueStore';
import './components/SiteHeader.css';
import './components/Hero.css';
import './components/SubjectGrid.css';
import './components/ReviewQueue.css';
import './components/KnowledgeBase.css';

/**
 * App shell.
 *
 * Sections are added one at a time so each piece of the page keeps its own
 * commit; the shell only owns the vertical order of the page.
 */
export default function App() {
  const today = new Date().toISOString().slice(0, 10);
  const dueExercises = selectDueExercises(EXERCISES);
  const dueToday = dueExercises.filter((item) => (item.dueAt ?? '') <= today);
  const countsBySubject = selectExerciseCountBySubject(EXERCISES);

  return (
    <div className="bc-app" id="top">
      <SiteHeader />

      <main>
        <Hero dueToday={dueToday} />
        <SubjectGrid subjects={SUBJECTS} countsBySubject={countsBySubject} />
        <KnowledgeBase items={KNOWLEDGE_POINTS} subjects={SUBJECTS} />
        <ReviewQueue items={dueExercises} subjects={SUBJECTS} />
      </main>
    </div>
  );
}
