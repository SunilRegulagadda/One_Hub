import { ArrowRight, CalendarClock } from "lucide-react";
import { taskStatuses } from "../../data/taskOptions";

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  });
}

function UpcomingTasks({ tasks }) {
  return (
    <section className="task-panel task-upcoming-panel">
      <div className="task-section-heading task-compact-heading">
        <div>
          <p className="task-eyebrow">COMING UP</p>
          <h2>Upcoming tasks</h2>
        </div>
        <a className="task-text-link" href="#tasks">
          View all <ArrowRight size={14} />
        </a>
      </div>
      {tasks.length === 0 ? (
        <div className="task-empty-state task-upcoming-empty">
          <CalendarClock size={20} />
          <strong>No upcoming deadlines</strong>
          <p>Tasks with future due dates will show up here.</p>
        </div>
      ) : (
        <div className="task-upcoming-list">
          {tasks.map((task) => (
            <article className="task-upcoming-item" key={task._id}>
              <span className={`task-upcoming-date priority-border-${task.priority.toLowerCase()}`}>
                {formatDate(task.dueDate)}
              </span>
              <div className="task-upcoming-copy">
                <strong>{task.title}</strong>
                <span>{task.category} · {taskStatuses.find((status) => status.value === task.status)?.label}</span>
              </div>
              <span className={`task-priority-dot priority-dot-${task.priority.toLowerCase()}`} aria-label={`${task.priority} priority`} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default UpcomingTasks;
