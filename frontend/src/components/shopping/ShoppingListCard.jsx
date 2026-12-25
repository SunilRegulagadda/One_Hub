import { ArrowUpRight, CalendarDays, CheckCircle2, Clock3, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import formatAmount from "../../lib/formatAmount";

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC"
    })
    : "Date not set";
}

function ShoppingListCard({ list, onEdit, onDelete }) {
  const summary = list.summary || {};
  const progress = summary.progress || 0;
  return (
    <article className="shopping-list-card">
      <div className="shopping-list-card-heading">
        <span className={`shopping-status-badge shopping-status-${list.status.toLowerCase()}`}>
          {list.status}
        </span>
        <div className="shopping-list-actions">
          <button type="button" className="shopping-icon-button" aria-label={`Edit ${list.name}`} onClick={() => onEdit(list)}>
            <Pencil size={14} />
          </button>
          <button type="button" className="shopping-icon-button shopping-icon-danger" aria-label={`Delete ${list.name}`} onClick={() => onDelete(list)}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <Link to={`/shopping/lists/${list._id}`} className="shopping-list-card-link">
        <h3>{list.name}</h3>
        <p>{list.description || "Plan the items you need in this list."}</p>
        <div className="shopping-list-card-meta">
          <span><CalendarDays size={13} /> {formatDate(list.shoppingDate)}</span>
          <span><Clock3 size={13} /> {summary.totalItems || 0} items</span>
        </div>
        <div className="shopping-progress-label">
          <span><CheckCircle2 size={13} /> {summary.purchasedItems || 0} of {summary.totalItems || 0} purchased</span>
          <strong>{progress}%</strong>
        </div>
        <div className="shopping-progress-track" role="progressbar" aria-label={`${list.name} shopping progress`} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="shopping-list-card-footer">
          <span>Estimated <strong>{formatAmount(summary.estimatedCost)}</strong></span>
          <span>Purchased <strong>{formatAmount(summary.actualCost)}</strong></span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </div>
      </Link>
    </article>
  );
}

export default ShoppingListCard;
