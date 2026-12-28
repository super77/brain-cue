const FOOTER_LINKS = [
  { label: 'Subjects', href: '#subjects' },
  { label: 'Review queue', href: '#review' },
  { label: 'Knowledge base', href: '#knowledge' },
  { label: 'Back to top', href: '#top' },
];

export default function SiteFooter() {
  return (
    <footer className="bc-footer">
      <div className="bc-container">
        <div className="bc-footer__top">
          <div className="bc-footer__brand">
            <span className="bc-footer__wordmark">
              Brain<span>Cue</span>
            </span>
            <p>
              A personal knowledge and revision workspace. Built with React,
              TypeScript and Supabase.
            </p>
          </div>

          <nav className="bc-footer__nav" aria-label="Footer">
            <ul>
              {FOOTER_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="bc-footer__legal">
          <span>© {new Date().getFullYear()} BrainCue</span>
          <span>Deployed to GitHub Pages with GitHub Actions</span>
        </div>
      </div>
    </footer>
  );
}
