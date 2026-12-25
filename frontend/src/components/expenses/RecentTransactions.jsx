import { ArrowRight } from "lucide-react";
import formatAmount from "../../lib/formatAmount";

function RecentTransactions({ transactions, loading }) {
  return (
    <section className="expense-panel recent-transactions">
      <div className="expense-section-heading compact-heading">
        <div>
          <p className="expense-eyebrow">LATEST ACTIVITY</p>
          <h2>Recent transactions</h2>
        </div>
        <a className="expense-text-link" href="#transactions">
          View all <ArrowRight size={14} />
        </a>
      </div>

      {loading ? (
        <div className="expense-inline-state"><span className="expense-spinner" /> Loading activity…</div>
      ) : transactions.length === 0 ? (
        <div className="expense-empty-state compact-empty">
          <strong>No activity yet</strong>
          <p>Your saved transactions will appear here.</p>
        </div>
      ) : (
        <div className="recent-list">
          {transactions.map((transaction) => (
            <div className="recent-row" key={transaction._id}>
              <span className={`recent-symbol recent-${transaction.type}`}>
                {transaction.type === "income" ? "+" : "−"}
              </span>
              <div className="recent-copy">
                <strong>{transaction.title}</strong>
                <span>{transaction.category}</span>
              </div>
              <strong className={`recent-amount amount-${transaction.type}`}>
                {transaction.type === "income" ? "+" : "−"}{formatAmount(transaction.amount)}
              </strong>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecentTransactions;
