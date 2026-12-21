import { useState } from 'react';
import { Plus, Save } from 'lucide-react';

const EMPTY = { title: '', description: '', status: 'Pending', priority: 'Medium', deadline: '' };

export default function TaskForm({ task, onSubmit, onCancel, submitting }) {
  // Mounted fresh each time the drawer opens
  const [form, setForm] = useState(() => (task ? {
    title: task.title,
    description: task.description || '',
    status: task.status,
    priority: task.priority,
    deadline: task.deadline?.slice(0, 10) || '',
  } : EMPTY));
  const [formError, setFormError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setFormError('Enter a title for the task.');
    setFormError('');
    const message = await onSubmit({ ...form, title: form.title.trim(), description: form.description.trim(), deadline: form.deadline || null });
    if (message) setFormError(message);
  };

  const field = (name, label, control) => (
    <label className="form-group">{label}{control}</label>
  );
  const select = (name, label, options) => field(name, label,
    <select name={name} value={form[name]} onChange={change}>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>);

  return (
    <form className="task-form" onSubmit={submit} noValidate>
      {formError && <p className="form-error" role="alert">{formError}</p>}
      {field('title', 'Title', <input id="task-title" name="title" maxLength={120} value={form.title} onChange={change} placeholder="e.g. Prepare project README" />)}
      {field('description', 'Description', <textarea name="description" maxLength={1000} rows="5" value={form.description} onChange={change} placeholder="Optional details" />)}
      <div className="form-row">
        {select('status', 'Status', ['Pending', 'In Progress', 'Completed'])}
        {select('priority', 'Priority', ['Low', 'Medium', 'High'])}
      </div>
      {field('deadline', 'Deadline', <input type="date" name="deadline" value={form.deadline} onChange={change} />)}
      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {task ? <Save size={16} /> : <Plus size={16} />}
          {submitting ? 'Saving…' : task ? 'Save changes' : 'Add task'}
        </button>
      </div>
    </form>
  );
}