import { Check, Circle, Pencil, Trash2 } from "lucide-react";

function TopicList({ topics, onToggle, onEdit, onDelete, busyTopicId }) {
  if (!topics.length) {
    return (
      <div className="shopping-empty-state learning-topic-empty">
        <strong>No topics in this course yet</strong>
        <p>Add topics to organize your learning and track your progress.</p>
      </div>
    );
  }

  return (
    <ol className="learning-topic-list">
      {topics.map((topic, index) => {
        const completed = topic.status === "Completed";
        const busy = busyTopicId === topic._id;
        return (
          <li className={`learning-topic-row${completed ? " is-completed" : ""}`} key={topic._id}>
            <span className="learning-topic-order">{index + 1}</span>
            <button
              className={`learning-topic-toggle${completed ? " is-checked" : ""}`}
              type="button"
              aria-label={`${completed ? "Mark" : "Mark"} ${topic.title} ${completed ? "pending" : "completed"}`}
              title={completed ? "Mark pending" : "Mark completed"}
              disabled={busy}
              onClick={() => onToggle(topic, completed ? "Pending" : "Completed")}
            >
              {completed ? <Check size={14} /> : <Circle size={15} />}
            </button>
            <div className="learning-topic-main">
              <strong>{topic.title}</strong>
              {topic.description && <span>{topic.description}</span>}
            </div>
            <span className={`learning-topic-status${completed ? " is-completed" : ""}`}>
              {completed ? "Completed" : "Pending"}
            </span>
            <div className="shopping-item-actions">
              <button type="button" className="shopping-icon-button" aria-label={`Edit ${topic.title}`} onClick={() => onEdit(topic)}>
                <Pencil size={14} />
              </button>
              <button type="button" className="shopping-icon-button shopping-icon-danger" aria-label={`Delete ${topic.title}`} onClick={() => onDelete(topic)}>
                <Trash2 size={14} />
              </button>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default TopicList;
