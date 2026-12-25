import { Check, Pencil, ShoppingBag, Trash2 } from "lucide-react";
import formatAmount from "../../lib/formatAmount";

function ShoppingItemList({ items, loading, onToggle, onEdit, onDelete }) {
  if (loading) {
    return <div className="shopping-loading-state"><span className="shopping-spinner" /> Loading items…</div>;
  }
  if (!items.length) {
    return (
      <div className="shopping-empty-state">
        <ShoppingBag size={24} />
        <strong>No items match this view</strong>
        <p>Add products or adjust your search and filters.</p>
      </div>
    );
  }
  return (
    <div className="shopping-item-list">
      {items.map((item) => {
        const total = item.quantity * item.unitPrice;
        return (
          <article className={`shopping-item-row${item.purchased ? " is-purchased" : ""}`} key={item._id}>
            <button
              className={`shopping-purchase-toggle${item.purchased ? " is-checked" : ""}`}
              type="button"
              onClick={() => onToggle(item, !item.purchased)}
              aria-label={item.purchased ? `Mark ${item.name} as pending` : `Mark ${item.name} as purchased`}
              aria-pressed={item.purchased}
            >
              {item.purchased && <Check size={14} />}
            </button>
            <div className="shopping-item-main">
              <strong>{item.name}</strong>
              <span>{item.category || "Uncategorized"}{item.notes ? ` · ${item.notes}` : ""}</span>
            </div>
            <span className="shopping-item-quantity">{item.quantity} × {formatAmount(item.unitPrice)}</span>
            <strong className="shopping-item-total">{formatAmount(total)}</strong>
            <div className="shopping-item-actions">
              <button className="shopping-icon-button" type="button" aria-label={`Edit ${item.name}`} onClick={() => onEdit(item)}>
                <Pencil size={14} />
              </button>
              <button className="shopping-icon-button shopping-icon-danger" type="button" aria-label={`Delete ${item.name}`} onClick={() => onDelete(item)}>
                <Trash2 size={14} />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default ShoppingItemList;
