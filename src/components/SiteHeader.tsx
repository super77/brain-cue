const NAV_ITEMS = [
  { label: 'Subjects', href: '#subjects' },
  { label: 'Review queue', href: '#review' },
  { label: 'Knowledge base', href: '#knowledge' },
  { label: 'About', href: '#about' },
];

export default function SiteHeader() {
  return (
    <header className="bc-header">
      <div className="bc-container bc-header__inner">
        <a className="bc-header__brand" href="#top" aria-label="BrainCue home">
          <span className="bc-header__mark" aria-hidden="true" />
          <span className="bc-header__wordmark">
            Brain<span>Cue</span>
          </span>
        </a>

        <nav className="bc-header__nav" aria-label="Main">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="bc-header__actions">
          <a className="bc-header__signin" href="#account">
            Sign in
          </a>
          <a className="bc-btn bc-btn--primary" href="#review">
            Start reviewing
          </a>
        </div>
      </div>
    </header>
  );
}
