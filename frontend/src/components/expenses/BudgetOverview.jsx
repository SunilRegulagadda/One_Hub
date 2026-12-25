import { ArrowRight } from "lucide-react";
import formatAmount from "../../lib/formatAmount";

function BudgetOverview({ budgets, loading }) {
  return (
    <section className="expense-panel budget-overview">
      <div className="expense-section-heading compact-heading">
        <div>
          <p className="expense-eyebrow">MONTHLY PLAN</p>
          <h2>Budget overview</h2>
        </div>
        <a className="expense-text-link" href="#budgets">
          Manage <ArrowRight size={14} />
        </a>
      </div>

      {loading ? (
        <div className="expense-inline-state"><span className="expense-spinner" /> Loading budgets…</div>
      ) : budgets.length === 0 ? (
        <div className="expense-empty-state compact-empty">
          <strong>No budgets for this month</strong>
          <p>Create a category budget to track your spending.</p>
        </div>
      ) : (
        <div className="budget-overview-list">
          {budgets.slice(0, 4).map((budget) => (
            <div className="budget-overview-item" key={budget._id}>
              <div className="budget-overview-line">
                <strong>{budget.category}</strong>
                <span>{formatAmount(budget.spent)} / {formatAmount(budget.monthlyLimit)}</span>
              </div>
              <div className="budget-progress">
                <span
                  className={`budget-progress-fill budget-${budget.status}`}
                  style={{ width: `${Math.min(budget.percentUsed, 100)}%` }}
                />
              </div>
              {budget.status !== "within-limit" && (
                <small className={`budget-warning budget-warning-${budget.status}`}>
                  {budget.status === "exceeded" ? "Budget exceeded" : "Approaching budget limit"}
                </small>
              )}
            </div>
          ))}
          {budgets.length > 4 && (
            <a className="expense-text-link budget-more-link" href="#budgets">
              See all {budgets.length} budgets <ArrowRight size={13} />
            </a>
          )}
        </div>
      )}
    </section>
  );
}

export default BudgetOverview;
