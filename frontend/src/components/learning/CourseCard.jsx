import { ArrowUpRight, CalendarDays, CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC"
    })
    : "No target date";
}

function statusLabel(status) {
  return status === "InProgress" ? "In progress" : status === "NotStarted" ? "Not started" : status;
}

function CourseCard({ course, onEdit, onDelete }) {
  return (
    <article className="learning-course-card">
      <div className="learning-course-card-heading">
        <span className={`learning-status-badge learning-status-${course.status.toLowerCase()}`}>
          {statusLabel(course.status)}
        </span>
        <div className="shopping-list-actions">
          <button type="button" className="shopping-icon-button" aria-label={`Edit ${course.title}`} onClick={() => onEdit(course)}>
            <Pencil size={14} />
          </button>
          <button type="button" className="shopping-icon-button shopping-icon-danger" aria-label={`Delete ${course.title}`} onClick={() => onDelete(course)}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <Link to={`/learning/courses/${course._id}`} className="learning-course-card-link">
        <h3>{course.title}</h3>
        <p>{course.description || "Build your knowledge one topic at a time."}</p>
        <div className="shopping-list-card-meta">
          {course.category && <span>{course.category}</span>}
          {course.platform && <span>{course.platform}</span>}
          <span><CalendarDays size={13} /> {formatDate(course.targetDate)}</span>
        </div>
        <div className="shopping-progress-label">
          <span><CheckCircle2 size={13} /> {course.completedTopics} of {course.totalTopics} topics complete</span>
          <strong>{course.progress}%</strong>
        </div>
        <div className="shopping-progress-track" role="progressbar" aria-label={`${course.title} progress`} aria-valuenow={course.progress} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${course.progress}%` }} />
        </div>
        <div className="learning-course-card-footer">
          <span>{course.instructor || "Self-paced learning"}</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </div>
      </Link>
    </article>
  );
}

export default CourseCard;
