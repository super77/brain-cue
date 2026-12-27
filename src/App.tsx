import { useState } from 'react';
import SiteHeader from './components/SiteHeader';
import Hero from './components/Hero';
import SubjectGrid from './components/SubjectGrid';
import KnowledgeBase from './components/KnowledgeBase';
import ReviewQueue from './components/ReviewQueue';
import StatsBand from './components/StatsBand';
import CtaBanner from './components/CtaBanner';
import SiteFooter from './components/SiteFooter';
import ManageView from './components/ManageView';
import {
  EXERCISES,
  KNOWLEDGE_POINTS,
  SUBJECTS,
  WORKSPACE_STATS,
} from './data/demoContent';
import {
  selectDueExercises,
  selectExerciseCountBySubject,
} from './store/useBrainCueStore';
import type { AppView } from './types';
import './components/SiteHeader.css';
import './components/Hero.css';
import './components/SubjectGrid.css';
import './components/KnowledgeBase.css';
import './components/ReviewQueue.css';
import './components/StatsBand.css';
import './components/CtaBanner.css';
import './components/SiteFooter.css';

/**
 * Two views share one page: the overview and the knowledge base manager.
 * The switch is local state rather than a router, because the site is a single
 * static document whose overview is anchor-navigated anyway.
 */
export default function App() {
  const [view, setView] = useState<AppView>('browse');

  const today = new Date().toISOString().slice(0, 10);
  const dueExercises = selectDueExercises(EXERCISES);
  const dueToday = dueExercises.filter((item) => (item.dueAt ?? '') <= today);
  const countsBySubject = selectExerciseCountBySubject(EXERCISES);

  return (
    <div className="bc-app" id="top">
      <SiteHeader view={view} onViewChange={setView} />

      {view === 'browse' ? (
        <main>
          <Hero dueToday={dueToday} />
          <SubjectGrid subjects={SUBJECTS} countsBySubject={countsBySubject} />
          <KnowledgeBase items={KNOWLEDGE_POINTS} subjects={SUBJECTS} />
          <ReviewQueue items={dueExercises} subjects={SUBJECTS} />
          <StatsBand stats={WORKSPACE_STATS} />
          <CtaBanner />
        </main>
      ) : (
        <ManageView />
      )}

      <SiteFooter />
    </div>
  );
}
