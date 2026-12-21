import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, CheckSquare, AlertCircle, Sun, Moon, List, Columns3, ClipboardList, Plus } from 'lucide-react';
import { fetchTasks, fetchTaskStats, createTask, updateTask, deleteTask } from './api/tasks';
import StatsBar from './components/StatsBar';
import TaskForm from './components/TaskForm';
import TaskCard from './components/TaskCard';
import Drawer from './components/Drawer';
import Toast from './components/Toast';
import ConfirmModal from './components/ConfirmModal';
import './App.css';

const STATUSES = ['Pending', 'In Progress', 'Completed'];

const read = (key, fallback) => {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
};
const save = (key, value) => {
  try { localStorage.setItem(key, value); } catch { /* storage unavailable */ }
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  // undefined = drawer closed, null = new task, object = editing
  const [formTask, setFormTask] = useState(undefined);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toasts, setToasts] = useState([]);
  const [view, setView] = useState(() => read('taskflow-view', 'list'));
  const [theme, setTheme] = useState(() =>
    read('taskflow-theme', window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const toastId = useRef(0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save('taskflow-theme', theme);
  }, [theme]);
  useEffect(() => save('taskflow-view', view), [view]);

  const dismiss = (id) => setToasts((list) => list.filter((t) => t.id !== id));
  const notify = (message, type = 'success') => {
    const id = ++toastId.current;
    setToasts((list) => [...list, { id, message, type }]);
    setTimeout(() => dismiss(id), 3500);
  };

  const loadData = useCallback(async () => {
    try {
      setError('');
      const [tasksData, statsData] = await Promise.all([
        fetchTasks({ search, status: statusFilter, priority: priorityFilter }),
        fetchTaskStats(),
      ]);
      setTasks(tasksData);
      setStats(statsData);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not connect to the TaskFlow API. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter]);

  useEffect(() => {
    const timer = setTimeout(loadData, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  // Runs one API action, shows a toast, then refreshes
  const run = async (action, success, failure) => {
    try {
      await action();
      notify(success);
      await loadData();
      return true;
    } catch (err) {
      notify(err.response?.data?.message || failure, 'error');
      return false;
    }
  };

  // Returns an error message to show inside the drawer, or null on success
  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (formTask) await updateTask(formTask._id, payload);
      else await createTask(payload);
      notify(formTask ? 'Task updated' : 'Task added');
      setFormTask(undefined);
      await loadData();
      return null;
    } catch (err) {
      return err.response?.data?.message || 'Failed to save task.';
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    const { _id } = pendingDelete;
    setPendingDelete(null);
    await run(() => deleteTask(_id), 'Task deleted', 'Failed to delete task.');
  };

  const handleStatusChange = ({ _id, title, description, priority, deadline }, status) =>
    run(() => updateTask(_id, { title, description, status, priority, deadline }),
      `Moved to ${status}`, 'Failed to update task status.');

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setPriorityFilter('All');
  };
  const filtered = search.trim() !== '' || statusFilter !== 'All' || priorityFilter !== 'All';

  const card = (task) => (
    <TaskCard key={task._id} task={task} onEdit={setFormTask}
      onDelete={() => setPendingDelete(task)} onStatusChange={handleStatusChange} />
  );

  const select = (value, onChange, label, allLabel, options) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
      <option value="All">{allLabel}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  let content;
  if (loading) {
    content = (
      <div className="tasks-list" aria-label="Loading tasks">
        {[1, 2, 3].map((n) => <div key={n} className="skeleton" />)}
      </div>
    );
  } else if (tasks.length === 0) {
    content = (
      <div className="empty-state">
        <ClipboardList size={36} />
        <h3>{filtered ? 'No matching tasks' : error ? 'Tasks could not load' : 'No tasks yet'}</h3>
        <p>{filtered ? 'Try a different search or filter.' : error ? 'Check the server, then try again.' : 'Add your first task to get started.'}</p>
        <button type="button" className="btn-primary"
          onClick={filtered ? clearFilters : error ? loadData : () => setFormTask(null)}>
          {filtered ? 'Clear filters' : error ? 'Try again' : 'Create a task'}
        </button>
      </div>
    );
  } else if (view === 'board') {
    content = (
      <div className="board">
        {STATUSES.map((status) => {
          const group = tasks.filter((t) => t.status === status);
          return (
            <div key={status} className="column" data-status={status}>
              <h3>{status} <span>{group.length}</span></h3>
              {group.length ? group.map(card) : <p className="column-empty">Nothing here</p>}
            </div>
          );
        })}
      </div>
    );
  } else {
    content = <div className="tasks-list">{tasks.map(card)}</div>;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">
          <div className="brand-icon"><CheckSquare size={24} /></div>
          <div>
            <h1>TaskFlow</h1>
            <p className="subtitle">Manage your tasks with clarity and speed</p>
          </div>
        </div>
        <div className="header-actions">
          <button type="button" className="btn-icon bordered"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button type="button" className="btn-primary" onClick={() => setFormTask(null)}>
            <Plus size={18} /> New Task
          </button>
        </div>
      </header>

      <main>
        <StatsBar stats={stats} />
        {error && (
          <div className="error-banner" role="alert"><AlertCircle size={18} /><span>{error}</span></div>
        )}
        <section>
            <div className="toolbar">
              <div className="search-box">
                <Search size={18} />
                <input type="search" placeholder="Search tasks by title" aria-label="Search tasks"
                  value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              {select(statusFilter, setStatusFilter, 'Filter by status', 'All statuses', STATUSES)}
              {select(priorityFilter, setPriorityFilter, 'Filter by priority', 'All priorities', ['High', 'Medium', 'Low'])}
              <div className="view-toggle">
                {[['list', 'List', List], ['board', 'Board', Columns3]].map(([key, label, Icon]) => (
                  <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}>
                    <Icon size={16} /> {label}
                  </button>
                ))}
              </div>
              {filtered && <button type="button" className="btn-link" onClick={clearFilters}>Clear</button>}
            </div>
            {content}
          </section>
      </main>

      {formTask !== undefined && (
        <Drawer title={formTask ? 'Edit task' : 'New task'} onClose={() => setFormTask(undefined)}>
          <TaskForm task={formTask} onSubmit={handleFormSubmit}
            onCancel={() => setFormTask(undefined)} submitting={submitting} />
        </Drawer>
      )}

      {pendingDelete && (
        <ConfirmModal title={pendingDelete.title} onConfirm={confirmDelete} onCancel={() => setPendingDelete(null)} />
      )}
      <Toast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}