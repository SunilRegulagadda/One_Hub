import { useState } from "react";
import { taskCategories, taskPriorities, taskStatuses } from "../../data/taskOptions";

function dateInputValue(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

function TaskForm({ task, onSubmit, onCancel }) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [category, setCategory] = useState(task?.category || "Personal");
  const [priority, setPriority] = useState(task?.priority || "Medium");
  const [status, setStatus] = useState(task?.status || "Todo");
  const [dueDate, setDueDate] = useState(dateInputValue(task?.dueDate));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Enter a title for this task.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        status,
        dueDate: dueDate ? new Date(`${dueDate}T00:00:00.000Z`).toISOString() : null
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="task-modal-backdrop">
      <section
        className="task-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
      >
        <div className="task-modal-heading">
          <div>
            <p className="task-eyebrow">{task ? "UPDATE YOUR PLAN" : "MAKE A PLAN"}</p>
            <h2 id="task-form-title">{task ? "Edit task" : "Create a task"}</h2>
          </div>
          <button className="task-close-button" type="button" onClick={onCancel} aria-label="Close form">
            ×
          </button>
        </div>

        <form className="task-form" onSubmit={handleSubmit}>
          {error && <p className="task-alert task-alert-error" role="alert">{error}</p>}
          <label className="task-field">
            <span>Title</span>
            <input
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What needs to get done?"
              maxLength={160}
              required
            />
          </label>
          <label className="task-field">
            <span>Description <small>(optional)</small></span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add a few details"
              maxLength={2000}
              rows={3}
            />
          </label>
          <div className="task-form-row">
            <label className="task-field">
              <span>Category</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {taskCategories.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
            <label className="task-field">
              <span>Priority</span>
              <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                {taskPriorities.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
          </div>
          <div className="task-form-row">
            <label className="task-field">
              <span>Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                {taskStatuses.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <label className="task-field">
              <span>Due date <small>(optional)</small></span>
              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </label>
          </div>
          <div className="task-form-actions">
            <button className="task-button task-button-quiet" type="button" onClick={onCancel}>
              Cancel
            </button>
            <button className="task-button task-button-primary" type="submit" disabled={submitting}>
              {submitting ? "Saving…" : task ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default TaskForm;
