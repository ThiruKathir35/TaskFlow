import { ListTodo, Clock, LoaderCircle, CircleCheck } from 'lucide-react';

export default function StatsBar({ stats }) {
  const items = [
    ['total', 'Total tasks', ListTodo],
    ['pending', 'Pending', Clock],
    ['inProgress', 'In progress', LoaderCircle],
    ['completed', 'Completed', CircleCheck],
  ];
  const percent = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <section className="stats">
      <div className="stats-grid">
        {items.map(([key, label, Icon]) => (
          <div key={key} className={`stat-card stat-${key}`}>
            <div>
              <span className="stat-label">{label}</span>
              <strong className="stat-value">{stats[key]}</strong>
            </div>
            <span className="stat-icon"><Icon size={20} /></span>
          </div>
        ))}
      </div>
      <div className="progress-label">
        <span>{stats.completed} of {stats.total} tasks completed</span>
        <strong>{percent}%</strong>
      </div>
      <div className="progress" role="progressbar" aria-label="Completion" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div style={{ width: `${percent}%` }} />
      </div>
    </section>
  );
}