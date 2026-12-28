import { useState } from 'react';
import SiteHeader from './components/SiteHeader';
import Hero from './components/Hero';
import SubjectGrid from './components/SubjectGrid';
import KnowledgeBase from './components/KnowledgeBase';
import ReviewQueue from './components/ReviewQueue';
import SiteFooter from './components/SiteFooter';
import ManageView from './components/ManageView';
import SignInView from './components/SignInView';
import {
  EXERCISES,
  KNOWLEDGE_POINTS,
  SUBJECTS,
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
import './components/SiteFooter.css';

/**
 * Three views share one page: the overview, the account screen and the knowledge
 * base manager. The switch is local state rather than a router, because the site
 * is a single static document whose overview is anchor-navigated anyway.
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
        </main>
      ) : view === 'signin' ? (
        <SignInView
          onSignedIn={() => setView('manage')}
          onOpenManager={() => setView('manage')}
        />
      ) : (
        <ManageView onRequestSignIn={() => setView('signin')} />
      )}

      <SiteFooter />
    </div>
  );
}
