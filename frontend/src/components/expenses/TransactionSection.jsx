import { useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { allTransactionCategories } from "../../data/expenseCategories";
import formatAmount from "../../lib/formatAmount";

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  });
}

function TransactionSection({
  transactions,
  pagination,
  filters,
  onFilterChange,
  loading,
  onAdd,
  onEdit,
  onDelete,
  onPageChange
}) {
  const [deleteError, setDeleteError] = useState("");

  async function confirmDelete(transaction) {
    if (!window.confirm(`Delete "${transaction.title}"? This cannot be undone.`)) {
      return;
    }

    setDeleteError("");
    try {
      await onDelete(transaction);
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  return (
    <section className="expense-panel" id="transactions">
      <div className="expense-section-heading">
        <div>
          <p className="expense-eyebrow">YOUR ACTIVITY</p>
          <h2>Transactions</h2>
          <p className="expense-section-description">Search, filter, edit, or remove your records.</p>
        </div>
        <button className="expense-button expense-button-primary" type="button" onClick={onAdd}>
          <Plus size={16} /> Add transaction
        </button>
      </div>

      <div className="transaction-filters">
        <label className="transaction-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => onFilterChange("search", event.target.value)}
            placeholder="Search title"
            aria-label="Search transactions by title"
          />
        </label>
        <select
          value={filters.type}
          onChange={(event) => onFilterChange("type", event.target.value)}
          aria-label="Filter by transaction type"
        >
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select
          value={filters.category}
          onChange={(event) => onFilterChange("category", event.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {allTransactionCategories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        <label className="transaction-date-filter">
          <span>From</span>
          <input
            type="date"
            value={filters.startDate}
            onChange={(event) => onFilterChange("startDate", event.target.value)}
            aria-label="Start date"
          />
        </label>
        <label className="transaction-date-filter">
          <span>To</span>
          <input
            type="date"
            value={filters.endDate}
            onChange={(event) => onFilterChange("endDate", event.target.value)}
            aria-label="End date"
          />
        </label>
      </div>

      {deleteError && <p className="expense-alert expense-alert-error" role="alert">{deleteError}</p>}
      <div className="transaction-table-wrap">
        <table className="transaction-table">
          <thead>
            <tr>
              <th scope="col">Transaction</th>
              <th scope="col">Category</th>
              <th scope="col">Date</th>
              <th scope="col">Type</th>
              <th scope="col" className="amount-column">Amount</th>
              <th scope="col"><span className="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction._id}>
                <td>
                  <strong className="transaction-title">{transaction.title}</strong>
                  {transaction.description && <small className="transaction-description">{transaction.description}</small>}
                </td>
                <td><span className="transaction-category">{transaction.category}</span></td>
                <td className="transaction-date">{formatDate(transaction.transactionDate)}</td>
                <td>
                  <span className={`transaction-type type-${transaction.type}`}>
                    {transaction.type === "income" ? "Income" : "Expense"}
                  </span>
                </td>
                <td className={`transaction-amount amount-${transaction.type}`}>
                  {transaction.type === "income" ? "+" : "−"}{formatAmount(transaction.amount)}
                </td>
                <td>
                  <div className="transaction-actions">
                    <button
                      type="button"
                      className="icon-action"
                      aria-label={`Edit ${transaction.title}`}
                      onClick={() => onEdit(transaction)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-action icon-action-danger"
                      aria-label={`Delete ${transaction.title}`}
                      onClick={() => confirmDelete(transaction)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="expense-inline-state"><span className="expense-spinner" /> Loading transactions…</div>}
        {!loading && transactions.length === 0 && (
          <div className="expense-empty-state">
            <strong>No transactions found</strong>
            <p>Add a transaction or adjust the search and filters.</p>
          </div>
        )}
      </div>

      {pagination.pages > 1 && (
        <div className="expense-pagination">
          <span>{pagination.total} transactions · page {pagination.page} of {pagination.pages}</span>
          <div>
            <button
              className="expense-button expense-button-quiet"
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => onPageChange(pagination.page - 1)}
            >
              Previous
            </button>
            <button
              className="expense-button expense-button-quiet"
              type="button"
              disabled={pagination.page >= pagination.pages || loading}
              onClick={() => onPageChange(pagination.page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default TransactionSection;
