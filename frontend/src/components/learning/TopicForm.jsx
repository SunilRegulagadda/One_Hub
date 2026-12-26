import { useState } from "react";

function TopicForm({ topic, nextOrder, onSubmit, onCancel }) {
  const [title, setTitle] = useState(topic?.title || "");
  const [description, setDescription] = useState(topic?.description || "");
  const [order, setOrder] = useState(topic ? String(topic.order) : String(nextOrder));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!title.trim()) {
      setError("Enter a title for this topic.");
      return;
    }
    if (!Number.isInteger(Number(order)) || Number(order) < 0) {
      setError("Order must be a non-negative whole number.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), order: Number(order) });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="shopping-modal-backdrop">
      <section className="shopping-modal learning-modal" role="dialog" aria-modal="true" aria-labelledby="learning-topic-form-title">
        <div className="shopping-modal-heading">
          <div>
            <p className="shopping-eyebrow">{topic ? "UPDATE THIS TOPIC" : "ADD TO YOUR COURSE"}</p>
            <h2 id="learning-topic-form-title">{topic ? "Edit topic" : "Add a topic"}</h2>
          </div>
          <button className="shopping-close-button" type="button" onClick={onCancel} aria-label="Close form">×</button>
        </div>
        <form className="shopping-form" onSubmit={handleSubmit}>
          {error && <p className="shopping-alert shopping-alert-error" role="alert">{error}</p>}
          <label className="shopping-field">
            <span>Topic title</span>
            <input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} required placeholder="e.g. Getting started" />
          </label>
          <label className="shopping-field">
            <span>Description <small>(optional)</small></span>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={3} placeholder="Add notes about this topic" />
          </label>
          <label className="shopping-field">
            <span>Topic order</span>
            <input type="number" min="0" max="1000000" step="1" value={order} onChange={(event) => setOrder(event.target.value)} required />
          </label>
          <div className="shopping-form-actions">
            <button className="shopping-button shopping-button-quiet" type="button" onClick={onCancel}>Cancel</button>
            <button className="shopping-button shopping-button-primary" type="submit" disabled={submitting}>
              {submitting ? "Saving…" : topic ? "Save topic" : "Add topic"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default TopicForm;
