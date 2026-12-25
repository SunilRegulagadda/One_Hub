import { useState } from "react";
import { expenseCategories, incomeCategories } from "../../data/expenseCategories";

function dateInputValue(value) {
  if (!value) {
    return new Date().toISOString().slice(0, 10);
  }
  return new Date(value).toISOString().slice(0, 10);
}

function TransactionForm({ transaction, onSubmit, onCancel }) {
  const [title, setTitle] = useState(transaction?.title || "");
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : "");
  const [type, setType] = useState(transaction?.type || "expense");
  const [category, setCategory] = useState(transaction?.category || "");
  const [description, setDescription] = useState(transaction?.description || "");
  const [transactionDate, setTransactionDate] = useState(
    dateInputValue(transaction?.transactionDate)
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const standardCategories = type === "income" ? incomeCategories : expenseCategories;
  const categories = [...new Set([
    ...standardCategories,
    ...(category && !standardCategories.includes(category) ? [category] : [])
  ])];

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const numericAmount = Number(amount);
    if (!title.trim() || !category || !transactionDate) {
      setError("Complete the title, category, amount, and date.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        amount: numericAmount,
        type,
        category,
        description: description.trim(),
        transactionDate: new Date(`${transactionDate}T00:00:00.000Z`).toISOString()
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="expense-modal-backdrop">
      <section
        className="expense-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-form-title"
      >
        <div className="expense-modal-heading">
          <div>
            <p className="expense-eyebrow">TRANSACTION</p>
            <h2 id="transaction-form-title">
              {transaction ? "Edit transaction" : "Add transaction"}
            </h2>
          </div>
          <button className="expense-close-button" type="button" onClick={onCancel} aria-label="Close form">
            ×
          </button>
        </div>
        <form className="expense-form" onSubmit={handleSubmit}>
          {error && <p className="expense-alert expense-alert-error" role="alert">{error}</p>}
          <label className="expense-field">
            <span>Title</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              placeholder="e.g. Grocery shopping"
              required
            />
          </label>
          <div className="expense-form-row">
            <label className="expense-field">
              <span>Amount</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
                required
              />
            </label>
            <label className="expense-field">
              <span>Type</span>
              <select value={type} onChange={(event) => setType(event.target.value)}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>
          </div>
          <div className="expense-form-row">
            <label className="expense-field">
              <span>Category</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)} required>
                <option value="" disabled>Select a category</option>
                {categories.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
            <label className="expense-field">
              <span>Date</span>
              <input
                type="date"
                value={transactionDate}
                onChange={(event) => setTransactionDate(event.target.value)}
                required
              />
            </label>
          </div>
          <label className="expense-field">
            <span>Description <small>(optional)</small></span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Add a note"
            />
          </label>
          <div className="expense-form-actions">
            <button className="expense-button expense-button-quiet" type="button" onClick={onCancel}>
              Cancel
            </button>
            <button className="expense-button expense-button-primary" type="submit" disabled={submitting}>
              {submitting ? "Saving…" : transaction ? "Save changes" : "Save transaction"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default TransactionForm;
