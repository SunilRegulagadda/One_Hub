import {
  AlarmClock,
  CheckCheck,
  CircleAlert,
  CircleDashed,
  ListTodo,
  Timer
} from "lucide-react";

const cards = [
  { key: "totalTasks", label: "Total tasks", icon: ListTodo, tone: "total" },
  { key: "pendingTasks", label: "To do", icon: CircleDashed, tone: "todo" },
  { key: "inProgressTasks", label: "In progress", icon: Timer, tone: "progress" },
  { key: "completedTasks", label: "Completed", icon: CheckCheck, tone: "completed" },
  { key: "overdueTasks", label: "Overdue", icon: CircleAlert, tone: "overdue" },
  { key: "dueTodayTasks", label: "Due today", icon: AlarmClock, tone: "today" }
];

function TaskSummary({ dashboard }) {
  return (
    <section className="task-summary-grid" aria-label="Task summary">
      {cards.map(({ key, label, icon: Icon, tone }) => (
        <article className={`task-summary-card task-summary-${tone}`} key={key}>
          <div className="task-summary-top">
            <span>{label}</span>
            <span className="task-summary-icon"><Icon size={16} /></span>
          </div>
          <strong>{dashboard[key]}</strong>
        </article>
      ))}
    </section>
  );
}

export default TaskSummary;
