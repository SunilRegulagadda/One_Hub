import { taskStatuses } from "../../data/taskOptions";

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC"
    })
    : "No due date";
}

function TaskDetails({ task, loading, onClose, onEdit }) {
  const statusLabel = taskStatuses.find((status) => status.value === task.status)?.label || task.status;

  return (
    <div className="task-modal-backdrop">
      <section
        className="task-modal task-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-detail-title"
      >
        <div className="task-modal-heading">
          <div>
            <p className="task-eyebrow">TASK DETAILS</p>
            <h2 id="task-detail-title">{task.title}</h2>
          </div>
          <button className="task-close-button" type="button" onClick={onClose} aria-label="Close details">
            ×
          </button>
        </div>
        <div className="task-detail-badges">
          <span className={`task-priority-badge priority-${task.priority.toLowerCase()}`}>{task.priority} priority</span>
          <span className={`task-status-badge status-${task.status.toLowerCase()}`}>{statusLabel}</span>
          <span className="task-category-badge">{task.category}</span>
        </div>
        {loading && <p className="task-detail-loading" role="status">Refreshing task details…</p>}
        <div className="task-detail-section">
          <h3>Description</h3>
          <p>{task.description || "No description added."}</p>
        </div>
        <dl className="task-detail-meta">
          <div><dt>Due date</dt><dd>{formatDate(task.dueDate)}</dd></div>
          <div><dt>Created</dt><dd>{formatDate(task.createdAt)}</dd></div>
          {task.completedAt && <div><dt>Completed</dt><dd>{formatDate(task.completedAt)}</dd></div>}
        </dl>
        <div className="task-form-actions">
          <button className="task-button task-button-quiet" type="button" onClick={onClose}>Close</button>
          <button className="task-button task-button-primary" type="button" onClick={onEdit}>Edit task</button>
        </div>
      </section>
    </div>
  );
}

export default TaskDetails;
