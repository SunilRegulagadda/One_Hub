import { useState } from "react";

function ShoppingItemForm({ item, onSubmit, onCancel }) {
  const [name, setName] = useState(item?.name || "");
  const [quantity, setQuantity] = useState(String(item?.quantity ?? 1));
  const [unitPrice, setUnitPrice] = useState(String(item?.unitPrice ?? 0));
  const [category, setCategory] = useState(item?.category || "");
  const [notes, setNotes] = useState(item?.notes || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Enter a name for this item.");
      return;
    }
    const numericQuantity = Number(quantity);
    const numericPrice = Number(unitPrice);
    if (!Number.isFinite(numericQuantity) || numericQuantity <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError("Unit price cannot be negative.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        quantity: numericQuantity,
        unitPrice: numericPrice,
        category: category.trim(),
        notes: notes.trim()
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="shopping-modal-backdrop">
      <section className="shopping-modal" role="dialog" aria-modal="true" aria-labelledby="shopping-item-form-title">
        <div className="shopping-modal-heading">
          <div>
            <p className="shopping-eyebrow">{item ? "UPDATE ITEM" : "ADD TO YOUR LIST"}</p>
            <h2 id="shopping-item-form-title">{item ? "Edit item" : "Add a shopping item"}</h2>
          </div>
          <button className="shopping-close-button" type="button" onClick={onCancel} aria-label="Close form">×</button>
        </div>
        <form className="shopping-form" onSubmit={handleSubmit}>
          {error && <p className="shopping-alert shopping-alert-error" role="alert">{error}</p>}
          <label className="shopping-field">
            <span>Product name</span>
            <input autoFocus value={name} onChange={(event) => setName(event.target.value)} maxLength={150} required placeholder="e.g. Oat milk" />
          </label>
          <div className="shopping-form-row">
            <label className="shopping-field">
              <span>Quantity</span>
              <input type="number" min="0.000001" step="any" value={quantity} onChange={(event) => setQuantity(event.target.value)} required />
            </label>
            <label className="shopping-field">
              <span>Unit price</span>
              <input type="number" min="0" step="any" value={unitPrice} onChange={(event) => setUnitPrice(event.target.value)} required />
            </label>
          </div>
          <label className="shopping-field">
            <span>Category <small>(optional)</small></span>
            <input value={category} onChange={(event) => setCategory(event.target.value)} maxLength={60} placeholder="e.g. Produce" />
          </label>
          <label className="shopping-field">
            <span>Notes <small>(optional)</small></span>
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500} rows={2} placeholder="Brand, size, or other details" />
          </label>
          <div className="shopping-form-actions">
            <button className="shopping-button shopping-button-quiet" type="button" onClick={onCancel}>Cancel</button>
            <button className="shopping-button shopping-button-primary" type="submit" disabled={submitting}>
              {submitting ? "Saving…" : item ? "Save item" : "Add item"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ShoppingItemForm;
