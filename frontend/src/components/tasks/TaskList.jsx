import { useState } from "react";
import { Check, Eye, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { taskStatuses } from "../../data/taskOptions";

function utcDayStart(date = new Date()) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function getDueDateState(task) {
  if (!task.dueDate || task.status === "Completed") {
    return "";
  }
  const dueDay = utcDayStart(new Date(task.dueDate));
  const today = utcDayStart();
  if (dueDay < today) {
    return "overdue";
  }
  if (dueDay === today) {
    return "due-today";
  }
  return "upcoming";
}

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC"
    })
    : "No due date";
}

function getStatusLabel(value) {
  return taskStatuses.find((status) => status.value === value)?.label || value;
}

function TaskList({ tasks, onDetails, onEdit, onDelete, onStatusChange }) {
  const [deleteError, setDeleteError] = useState("");

  async function confirmDelete(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
      return;
    }
    setDeleteError("");
    try {
      await onDelete(task);
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  return (
    <>
      {deleteError && <p className="task-alert task-alert-error" role="alert">{deleteError}</p>}
      <div className="task-list">
        {tasks.map((task) => {
          const dueState = getDueDateState(task);
          const isCompleted = task.status === "Completed";
          return (
            <article className={`task-card${dueState ? ` task-card-${dueState}` : ""}${isCompleted ? " task-card-completed" : ""}`} key={task._id}>
              <div className="task-card-main">
                <div className="task-card-title-row">
                  <h3>{task.title}</h3>
                  {dueState === "overdue" && <span className="task-due-label task-due-overdue">Overdue</span>}
                  {dueState === "due-today" && <span className="task-due-label task-due-today">Due today</span>}
                </div>
                <p className="task-card-description">{task.description || "No description"}</p>
                <div className="task-card-meta">
                  <span className="task-category-badge">{task.category}</span>
                  <span className={`task-priority-badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                  <span className={`task-status-badge status-${task.status.toLowerCase()}`}>{getStatusLabel(task.status)}</span>
                  <span className={`task-card-due ${dueState ? `due-${dueState}` : ""}`}>
                    {formatDate(task.dueDate)}
                  </span>
                </div>
              </div>
              <div className="task-card-actions">
                <button className="task-icon-action" type="button" aria-label={`View ${task.title}`} onClick={() => onDetails(task)}>
                  <Eye size={15} />
                </button>
                <button className="task-icon-action" type="button" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}>
                  <Pencil size={15} />
                </button>
                <button
                  className="task-icon-action"
                  type="button"
                  aria-label={isCompleted ? `Reopen ${task.title}` : `Complete ${task.title}`}
                  onClick={() => onStatusChange(task, isCompleted ? "Todo" : "Completed")}
                >
                  {isCompleted ? <RotateCcw size={15} /> : <Check size={16} />}
                </button>
                <button className="task-icon-action task-icon-danger" type="button" aria-label={`Delete ${task.title}`} onClick={() => confirmDelete(task)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

export default TaskList;
