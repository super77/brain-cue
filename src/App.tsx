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
  selectDueExercises,
  selectExerciseCountBySubject,
} from './store/useBrainCueStore';
import { useOverviewData, type OverviewStatus } from './hooks/useOverviewData';
import type { AppView } from './types';
import './components/SiteHeader.css';
import './components/Hero.css';
import './components/SubjectGrid.css';
import './components/KnowledgeBase.css';
import './components/ReviewQueue.css';
import './components/SiteFooter.css';

type Section = 'subjects' | 'notes' | 'review';

/**
 * The line under a heading when the section has nothing to list. The reason
 * matters: a fresh project without secrets, a visitor who has not signed in,
 * and an account that has not written anything are three different stories.
 */
function emptyHint(status: OverviewStatus, section: Section): string {
  switch (status) {
    case 'no-config':
      return '这个构建没有数据库配置。配好 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY 之后，登录才读得到内容。';

    case 'signed-out':
      return '登录后这里显示你自己的内容。';

    case 'loading':
      return '读取中…';

    case 'error':
      return '读取失败。检查网络或数据库权限，然后刷新页面。';

    case 'ready':
      if (section === 'subjects') {
        return '还没有科目。去 Manage 新增第一个。';
      }
      if (section === 'notes') {
        return '还没有笔记。去 Manage 写下第一条。';
      }
      return '没有到期的题。生成过的题会按到期日排在这里。';
  }
}

/**
 * Three views share one page: the overview, the account screen and the knowledge
 * base manager. The switch is local state rather than a router, because the site
 * is a single static document whose overview is anchor-navigated anyway.
 */
export default function App() {
  const [view, setView] = useState<AppView>('browse');
  const { status, subjects, notes, exercises } = useOverviewData();

  const today = new Date().toISOString().slice(0, 10);
  const dueExercises = selectDueExercises(exercises);
  const dueToday = dueExercises.filter(
    (item) => item.dueAt !== null && item.dueAt <= today,
  );
  const countsBySubject = selectExerciseCountBySubject(exercises);

  return (
    <div className="bc-app" id="top">
      <SiteHeader view={view} onViewChange={setView} />

      {view === 'browse' ? (
        <main>
          <Hero
            dueToday={dueToday}
            subjectCount={subjects.length}
            countsKnown={status === 'ready'}
          />
          <SubjectGrid
            subjects={subjects}
            countsBySubject={countsBySubject}
            hint={emptyHint(status, 'subjects')}
            today={today}
          />
          <KnowledgeBase
            items={notes}
            subjects={subjects}
            hint={emptyHint(status, 'notes')}
          />
          <ReviewQueue
            items={dueExercises}
            subjects={subjects}
            hint={emptyHint(status, 'review')}
          />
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
