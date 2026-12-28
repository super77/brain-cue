import type { AppView } from '../types';

const NAV_ITEMS = [
  { label: 'Subjects', href: '#subjects' },
  { label: 'Knowledge base', href: '#knowledge' },
  { label: 'Review queue', href: '#review' },
];

interface SiteHeaderProps {
  view: AppView;
  onViewChange: (view: AppView) => void;
}

/**
 * Every section link belongs to the overview, so clicking one first switches
 * back to it; "Sign in" opens the account screen and "Manage" the manager.
 */
export default function SiteHeader({ view, onViewChange }: SiteHeaderProps) {
  return (
    <header className="bc-header">
      <div className="bc-container bc-header__inner">
        <a
          className="bc-header__brand"
          href="#top"
          aria-label="BrainCue home"
          onClick={() => onViewChange('browse')}
        >
          <span className="bc-header__mark" aria-hidden="true" />
          <span className="bc-header__wordmark">
            Brain<span>Cue</span>
          </span>
        </a>

        <nav className="bc-header__nav" aria-label="Main">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className={view === 'browse' ? undefined : 'is-inactive'}
                  onClick={() => onViewChange('browse')}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#manage"
                className={view === 'manage' ? 'is-active' : undefined}
                aria-current={view === 'manage'}
                onClick={() => onViewChange('manage')}
              >
                Manage
              </a>
            </li>
          </ul>
        </nav>

        <div className="bc-header__actions">
          <a
            className="bc-header__signin"
            href="#signin"
            aria-current={view === 'signin'}
            onClick={() => onViewChange('signin')}
          >
            Sign in
          </a>
          <a
            className="bc-btn bc-btn--primary"
            href="#review"
            onClick={() => onViewChange('browse')}
          >
            Start reviewing
          </a>
        </div>
      </div>
    </header>
  );
}
