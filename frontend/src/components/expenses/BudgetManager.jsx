import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { expenseCategories } from "../../data/expenseCategories";
import formatAmount from "../../lib/formatAmount";

function BudgetManager({ budgets, period, loading, onPeriodChange, onSave, onDelete }) {
  const [editingBudget, setEditingBudget] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [monthlyLimit, setMonthlyLimit] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  function startCreate() {
    setEditingBudget(null);
    setCategory("");
    setMonthlyLimit("");
    setFormError("");
    setFormOpen(true);
  }

  function startEdit(budget) {
    setEditingBudget(budget);
    setCategory(budget.category);
    setMonthlyLimit(String(budget.monthlyLimit));
    setFormError("");
    setFormOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    const numericLimit = Number(monthlyLimit);

    if (!category || !Number.isFinite(numericLimit) || numericLimit <= 0) {
      setFormError("Select a category and enter a limit greater than zero.");
      return;
    }

    setSubmitting(true);
    try {
      await onSave({ category, monthlyLimit: numericLimit }, editingBudget);
      setFormOpen(false);
      setEditingBudget(null);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(budget) {
    if (!window.confirm(`Delete the ${budget.category} budget?`)) {
      return;
    }

    setDeleteError("");
    try {
      await onDelete(budget);
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  return (
    <section className="expense-panel" id="budgets">
      <div className="expense-section-heading">
        <div>
          <p className="expense-eyebrow">SPENDING PLAN</p>
          <h2>Monthly budgets</h2>
          <p className="expense-section-description">Set category limits and keep an eye on progress.</p>
        </div>
        <button className="expense-button expense-button-primary" type="button" onClick={startCreate}>
          <Plus size={16} /> Add budget
        </button>
      </div>

      <div className="budget-period-row">
        <label className="expense-field budget-period-field">
          <span>Budget period</span>
          <input type="month" value={period.value} onChange={(event) => onPeriodChange(event.target.value)} />
        </label>
      </div>

      {deleteError && <p className="expense-alert expense-alert-error" role="alert">{deleteError}</p>}
      {loading ? (
        <div className="expense-inline-state"><span className="expense-spinner" /> Loading budgets…</div>
      ) : budgets.length === 0 ? (
        <div className="expense-empty-state">
          <strong>No budgets for this period</strong>
          <p>Choose another month or create a category budget.</p>
        </div>
      ) : (
        <div className="budget-grid">
          {budgets.map((budget) => (
            <article className="budget-card" key={budget._id}>
              <div className="budget-card-head">
                <div>
                  <p className="expense-eyebrow">{budget.category}</p>
                  <strong className="budget-remaining">{formatAmount(budget.remaining)}</strong>
                  <span className="budget-subtitle">remaining of {formatAmount(budget.monthlyLimit)}</span>
                </div>
                <div className="budget-card-actions">
                  <button type="button" className="icon-action" aria-label={`Edit ${budget.category} budget`} onClick={() => startEdit(budget)}>
                    <Pencil size={15} />
                  </button>
                  <button type="button" className="icon-action icon-action-danger" aria-label={`Delete ${budget.category} budget`} onClick={() => handleDelete(budget)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="budget-progress budget-progress-large">
                <span
                  className={`budget-progress-fill budget-${budget.status}`}
                  style={{ width: `${Math.min(budget.percentUsed, 100)}%` }}
                />
              </div>
              <div className="budget-detail-line">
                <span>{formatAmount(budget.spent)} spent</span>
                <span>{Math.round(budget.percentUsed)}% used</span>
              </div>
              {budget.status !== "within-limit" && (
                <p className={`budget-warning budget-warning-${budget.status}`}>
                  {budget.status === "exceeded"
                    ? `Over budget by ${formatAmount(Math.abs(budget.remaining))}.`
                    : "You are approaching this budget limit."}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {formOpen && (
        <div className="expense-modal-backdrop">
          <section className="expense-modal" role="dialog" aria-modal="true" aria-labelledby="budget-form-title">
            <div className="expense-modal-heading">
              <div>
                <p className="expense-eyebrow">MONTHLY PLAN</p>
                <h2 id="budget-form-title">{editingBudget ? "Edit budget" : "Create budget"}</h2>
              </div>
              <button className="expense-close-button" type="button" onClick={() => setFormOpen(false)} aria-label="Close form">
                ×
              </button>
            </div>
            <form className="expense-form" onSubmit={handleSubmit}>
              {formError && <p className="expense-alert expense-alert-error" role="alert">{formError}</p>}
              <label className="expense-field">
                <span>Category</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)} required>
                  <option value="" disabled>Select a category</option>
                  {[...new Set([...expenseCategories, ...(category && !expenseCategories.includes(category) ? [category] : [])])]
                    .map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </label>
              <label className="expense-field">
                <span>Monthly limit</span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={monthlyLimit}
                  onChange={(event) => setMonthlyLimit(event.target.value)}
                  placeholder="0.00"
                  required
                />
              </label>
              <p className="budget-form-period">
                Applies to {new Date(`${period.value}-01T00:00:00`).toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric"
                })}.
              </p>
              <div className="expense-form-actions">
                <button className="expense-button expense-button-quiet" type="button" onClick={() => setFormOpen(false)}>
                  Cancel
                </button>
                <button className="expense-button expense-button-primary" type="submit" disabled={submitting}>
                  {submitting ? "Saving…" : editingBudget ? "Save changes" : "Create budget"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

export default BudgetManager;
