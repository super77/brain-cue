const FOOTER_COLUMNS = [
  {
    title: 'Workspace',
    links: ['Subjects', 'Review queue', 'Knowledge base'],
  },
  {
    title: 'Content',
    links: ['Python', 'IELTS', 'Putonghua', 'Civil service'],
  },
  {
    title: 'Account',
    links: ['Sign in', 'Sync status', 'Export data'],
  },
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
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map((link) => (
                    <li key={link}>
                      <a href="#top">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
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
