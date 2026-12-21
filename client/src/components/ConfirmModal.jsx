import { useEffect, useRef } from 'react';

export default function ConfirmModal({ title, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className="modal" onCancel={onCancel}>
      <h2>Delete this task?</h2>
      <p>“{title}” will be permanently deleted.</p>
      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel} autoFocus>Keep task</button>
        <button type="button" className="btn-primary btn-delete" onClick={onConfirm}>Delete task</button>
      </div>
    </dialog>
  );
}