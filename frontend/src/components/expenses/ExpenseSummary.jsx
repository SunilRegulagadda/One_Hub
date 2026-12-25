import { ArrowDownRight, ArrowUpRight, CircleDollarSign, Wallet } from "lucide-react";
import formatAmount from "../../lib/formatAmount";

function ExpenseSummary({ totals, currentMonth }) {
  const cards = [
    {
      label: "Total income",
      value: totals.totalIncome,
      note: "All recorded income",
      icon: ArrowDownRight,
      tone: "income"
    },
    {
      label: "Total expenses",
      value: totals.totalExpenses,
      note: "All recorded spending",
      icon: ArrowUpRight,
      tone: "expense"
    },
    {
      label: "Current balance",
      value: totals.currentBalance,
      note: `${currentMonth.transactionCount} transactions this month`,
      icon: Wallet,
      tone: "balance"
    },
    {
      label: "This month",
      value: currentMonth.totalExpenses,
      note: `${currentMonth.transactionCount} transactions`,
      icon: CircleDollarSign,
      tone: "month"
    }
  ];

  return (
    <section className="expense-summary-grid" aria-label="Expense summary">
      {cards.map(({ label, value, note, icon: Icon, tone }) => (
        <article className={`expense-summary-card summary-${tone}`} key={label}>
          <div className="expense-summary-top">
            <span>{label}</span>
            <span className="expense-summary-icon"><Icon size={17} /></span>
          </div>
          <strong className="expense-summary-value">{formatAmount(value)}</strong>
          <span className="expense-summary-note">{note}</span>
        </article>
      ))}
    </section>
  );
}

export default ExpenseSummary;
