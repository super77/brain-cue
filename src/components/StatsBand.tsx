import type { WorkspaceStat } from '../types';

interface StatsBandProps {
  stats: WorkspaceStat[];
}

export default function StatsBand({ stats }: StatsBandProps) {
  return (
    <section className="bc-stats" aria-label="Workspace statistics">
      <div className="bc-container bc-stats__inner">
        <ul>
          {stats.map((stat) => (
            <li key={stat.label}>
              <span className="bc-stats__value">{stat.value}</span>
              <span className="bc-stats__label">{stat.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
