import { useState } from "react";

function dateInputValue(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

function ShoppingListForm({ list, onSubmit, onCancel }) {
  const [name, setName] = useState(list?.name || "");
  const [description, setDescription] = useState(list?.description || "");
  const [shoppingDate, setShoppingDate] = useState(dateInputValue(list?.shoppingDate));
  const [status, setStatus] = useState(list?.status || "Active");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Enter a name for this shopping list.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        shoppingDate: shoppingDate
          ? new Date(`${shoppingDate}T00:00:00.000Z`).toISOString()
          : null,
        status
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="shopping-modal-backdrop">
      <section className="shopping-modal" role="dialog" aria-modal="true" aria-labelledby="shopping-list-form-title">
        <div className="shopping-modal-heading">
          <div>
            <p className="shopping-eyebrow">{list ? "UPDATE YOUR PLAN" : "MAKE A PLAN"}</p>
            <h2 id="shopping-list-form-title">{list ? "Edit shopping list" : "Create a shopping list"}</h2>
          </div>
          <button className="shopping-close-button" type="button" onClick={onCancel} aria-label="Close form">×</button>
        </div>
        <form className="shopping-form" onSubmit={handleSubmit}>
          {error && <p className="shopping-alert shopping-alert-error" role="alert">{error}</p>}
          <label className="shopping-field">
            <span>List name</span>
            <input autoFocus value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required placeholder="e.g. Weekly groceries" />
          </label>
          <label className="shopping-field">
            <span>Description <small>(optional)</small></span>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} rows={3} placeholder="What is this shopping trip for?" />
          </label>
          <div className="shopping-form-row">
            <label className="shopping-field">
              <span>Shopping date <small>(optional)</small></span>
              <input type="date" value={shoppingDate} onChange={(event) => setShoppingDate(event.target.value)} />
            </label>
            <label className="shopping-field">
              <span>Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Archived">Archived</option>
              </select>
            </label>
          </div>
          <div className="shopping-form-actions">
            <button className="shopping-button shopping-button-quiet" type="button" onClick={onCancel}>Cancel</button>
            <button className="shopping-button shopping-button-primary" type="submit" disabled={submitting}>
              {submitting ? "Saving…" : list ? "Save changes" : "Create list"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ShoppingListForm;
