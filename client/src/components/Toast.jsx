import { CircleCheck, AlertCircle, X } from 'lucide-react';

export default function Toast({ toasts, onDismiss }) {
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map(({ id, message, type }) => (
        <div key={id} className={`toast ${type}`}>
          {type === 'error' ? <AlertCircle size={18} /> : <CircleCheck size={18} />}
          <span>{message}</span>
          <button type="button" className="btn-icon" onClick={() => onDismiss(id)} aria-label="Dismiss"><X size={14} /></button>
        </div>
      ))}
    </div>
  );
}