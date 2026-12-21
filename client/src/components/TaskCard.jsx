import { Circle, CircleCheck, Pencil, Trash2, Calendar } from 'lucide-react';

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const done = task.status === 'Completed';
  const due = task.deadline?.slice(0, 10);
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
  const overdue = !done && due && due < today;

  return (
    <article className={`task-card priority-${task.priority.toLowerCase()} ${done ? 'done' : ''}`}>
      <div className="card-top">
        <button type="button" className="btn-icon check" onClick={() => onStatusChange(task, done ? 'Pending' : 'Completed')}
          aria-label={done ? 'Mark as pending' : 'Mark as completed'}>
          {done ? <CircleCheck size={20} /> : <Circle size={20} />}
        </button>
        <h4>{task.title}</h4>
        <button type="button" className="btn-icon" onClick={() => onEdit(task)} aria-label="Edit task"><Pencil size={16} /></button>
        <button type="button" className="btn-icon danger" onClick={onDelete} aria-label="Delete task"><Trash2 size={16} /></button>
      </div>
      {task.description && <p className="description">{task.description}</p>}
      <div className="card-meta">
        <select className="status-select" data-status={task.status} value={task.status} aria-label="Task status"
          onChange={(e) => onStatusChange(task, e.target.value)}>
          <option>Pending</option><option>In Progress</option><option>Completed</option>
        </select>
        <span className="badge">{task.priority}</span>
        {due && (
          <span className={`deadline ${overdue ? 'overdue' : ''}`}>
            <Calendar size={14} />
            {overdue && 'Overdue: '}
            {new Date(due).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}
          </span>
        )}
      </div>
    </article>
  );
}