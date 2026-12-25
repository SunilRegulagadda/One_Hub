import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import BudgetManager from "../components/expenses/BudgetManager";
import BudgetOverview from "../components/expenses/BudgetOverview";
import ExpenseReports from "../components/expenses/ExpenseReports";
import ExpenseSummary from "../components/expenses/ExpenseSummary";
import RecentTransactions from "../components/expenses/RecentTransactions";
import TransactionForm from "../components/expenses/TransactionForm";
import TransactionSection from "../components/expenses/TransactionSection";
import getApiErrorMessage from "../lib/apiError";
import {
  createBudget,
  createTransaction,
  deleteBudget,
  deleteTransaction,
  getBudgets,
  getCategoryReport,
  getExpenseDashboard,
  getMonthlyReport,
  getTransactions,
  updateBudget,
  updateTransaction
} from "../services/expenseApi";

function currentMonthValue() {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

function parseMonthValue(value) {
  const [year, month] = value.split("-").map(Number);
  return { year, month };
}

const emptyFilters = {
  search: "",
  type: "",
  category: "",
  startDate: "",
  endDate: ""
};

const emptyPagination = { page: 1, limit: 10, total: 0, pages: 0 };

function ExpenseManagerPage() {
  const [budgetMonthValue, setBudgetMonthValue] = useState(currentMonthValue);
  const period = useMemo(() => parseMonthValue(budgetMonthValue), [budgetMonthValue]);
  const [reportYear, setReportYear] = useState(new Date().getUTCFullYear());

  const [dashboard, setDashboard] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [categoryReport, setCategoryReport] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [overviewError, setOverviewError] = useState("");
  const [reportsError, setReportsError] = useState("");

  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(emptyPagination);
  const [filterInputs, setFilterInputs] = useState(emptyFilters);
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);
  const [transactionPage, setTransactionPage] = useState(1);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState("");

  const [transactionEditor, setTransactionEditor] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError("");
    try {
      const [dashboardData, budgetData] = await Promise.all([
        getExpenseDashboard(),
        getBudgets(period)
      ]);
      setDashboard(dashboardData);
      setBudgets(budgetData);
    } catch (error) {
      setOverviewError(getApiErrorMessage(error, "Unable to load expense totals and budgets."));
    } finally {
      setOverviewLoading(false);
    }
  }, [period]);

  const loadReports = useCallback(async () => {
    setReportsLoading(true);
    setReportsError("");
    try {
      const [monthlyData, categoryData] = await Promise.all([
        getMonthlyReport(reportYear),
        getCategoryReport(period)
      ]);
      setMonthlyReport(monthlyData);
      setCategoryReport(categoryData);
    } catch (error) {
      setReportsError(getApiErrorMessage(error, "Unable to load expense reports."));
    } finally {
      setReportsLoading(false);
    }
  }, [period, reportYear]);

  const loadTransactions = useCallback(async (page = transactionPage) => {
    setTransactionsLoading(true);
    setTransactionsError("");
    const params = { page, limit: emptyPagination.limit };
    for (const [key, value] of Object.entries(appliedFilters)) {
      if (value) {
        params[key] = value;
      }
    }

    try {
      const result = await getTransactions(params);
      setTransactions(result.transactions);
      setPagination(result.pagination);
      return result.pagination;
    } catch (error) {
      setTransactionsError(getApiErrorMessage(error, "Unable to load transactions."));
      return null;
    } finally {
      setTransactionsLoading(false);
    }
  }, [appliedFilters, transactionPage]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setAppliedFilters(filterInputs);
      setTransactionPage(1);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [filterInputs]);

  async function saveTransaction(values) {
    setSuccessMessage("");
    try {
      const editing = Boolean(transactionEditor?.transaction);
      if (editing) {
        await updateTransaction(transactionEditor.transaction._id, values);
      } else {
        await createTransaction(values);
        setTransactionPage(1);
      }
      setTransactionEditor(null);
      setSuccessMessage(editing
        ? "Transaction updated."
        : "Transaction added.");
      await Promise.all([
        loadOverview(),
        loadReports(),
        loadTransactions(editing ? transactionPage : 1)
      ]);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Unable to save this transaction."));
    }
  }

  async function removeTransaction(transaction) {
    setSuccessMessage("");
    try {
      await deleteTransaction(transaction._id);
      setSuccessMessage("Transaction deleted.");
      const requestedPage = transactionPage;
      const [, , refreshedPagination] = await Promise.all([
        loadOverview(),
        loadReports(),
        loadTransactions(requestedPage)
      ]);
      if (refreshedPagination && requestedPage > refreshedPagination.pages) {
        setTransactionPage(Math.max(refreshedPagination.pages, 1));
      }
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Unable to delete this transaction."));
    }
  }

  async function saveBudget(values, existingBudget) {
    setSuccessMessage("");
    const details = { ...values, ...period };
    try {
      if (existingBudget) {
        await updateBudget(existingBudget._id, details);
        setSuccessMessage("Budget updated.");
      } else {
        await createBudget(details);
        setSuccessMessage("Budget created.");
      }
      await loadOverview();
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Unable to save this budget."));
    }
  }

  async function removeBudget(budget) {
    setSuccessMessage("");
    try {
      await deleteBudget(budget._id);
      setSuccessMessage("Budget deleted.");
      await loadOverview();
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Unable to delete this budget."));
    }
  }

  function updateFilter(key, value) {
    setFilterInputs((current) => ({ ...current, [key]: value }));
  }

  function changeBudgetMonth(value) {
    if (value) {
      setBudgetMonthValue(value);
    }
  }

  return (
    <div className="expense-app">
      <header className="expense-topbar">
        <Link className="expense-back-link" to="/">
          <ArrowLeft size={16} /> Back to workspace
        </Link>
        <span className="expense-topbar-brand"><span className="expense-brand-mark">O</span> OneHub</span>
      </header>

      <main className="expense-main">
        <section className="expense-page-heading">
          <div>
            <p className="expense-eyebrow">PERSONAL FINANCE</p>
            <h1>Expense Manager</h1>
            <p>Keep income, spending, and monthly plans clear in one place.</p>
          </div>
          <button
            className="expense-button expense-button-quiet"
            type="button"
            onClick={() => Promise.all([loadOverview(), loadReports(), loadTransactions()])}
            disabled={overviewLoading || reportsLoading || transactionsLoading}
          >
            <RefreshCw size={15} /> Refresh data
          </button>
        </section>

        {successMessage && (
          <p className="expense-alert expense-alert-success" role="status">{successMessage}</p>
        )}

        {overviewError && (
          <div className="expense-alert expense-alert-error" role="alert">
            <span>{overviewError}</span>
            <button type="button" onClick={loadOverview}>Retry</button>
          </div>
        )}

        {overviewLoading && !dashboard ? (
          <div className="expense-panel expense-loading-panel">
            <span className="expense-spinner" /> Loading your expense data…
          </div>
        ) : dashboard && (
          <>
            <ExpenseSummary totals={dashboard.totals} currentMonth={dashboard.currentMonth} />
            <div className="expense-dashboard-grid">
              <RecentTransactions
                transactions={dashboard.recentTransactions}
                loading={overviewLoading}
              />
              <BudgetOverview budgets={dashboard.budgetOverview} loading={overviewLoading} />
            </div>
          </>
        )}

        <section className="expense-month-context">
          <label className="expense-field">
            <span>Budget and category report period</span>
            <input
              type="month"
              value={budgetMonthValue}
              onChange={(event) => changeBudgetMonth(event.target.value)}
            />
          </label>
          {dashboard && (
            <span className="expense-month-spend">
              Current month spending: <strong>{dashboard.currentMonth.year}-{String(dashboard.currentMonth.month).padStart(2, "0")}</strong>
            </span>
          )}
        </section>

        {reportsError && (
          <div className="expense-alert expense-alert-error" role="alert">
            <span>{reportsError}</span>
            <button type="button" onClick={loadReports}>Retry</button>
          </div>
        )}
        <ExpenseReports
          monthlyReport={monthlyReport}
          categoryReport={categoryReport}
          period={period}
          reportYear={reportYear}
          onReportYearChange={setReportYear}
          loading={reportsLoading}
        />

        {transactionsError && (
          <div className="expense-alert expense-alert-error" role="alert">
            <span>{transactionsError}</span>
            <button type="button" onClick={loadTransactions}>Retry</button>
          </div>
        )}
        <TransactionSection
          transactions={transactions}
          pagination={pagination}
          filters={filterInputs}
          onFilterChange={updateFilter}
          loading={transactionsLoading}
          onAdd={() => setTransactionEditor({ transaction: null })}
          onEdit={(transaction) => setTransactionEditor({ transaction })}
          onDelete={removeTransaction}
          onPageChange={setTransactionPage}
        />

        <BudgetManager
          budgets={budgets}
          period={{ ...period, value: budgetMonthValue }}
          loading={overviewLoading}
          onPeriodChange={changeBudgetMonth}
          onSave={saveBudget}
          onDelete={removeBudget}
        />
      </main>

      {transactionEditor && (
        <TransactionForm
          key={transactionEditor.transaction?._id || "new"}
          transaction={transactionEditor.transaction}
          onSubmit={saveTransaction}
          onCancel={() => setTransactionEditor(null)}
        />
      )}
    </div>
  );
}

export default ExpenseManagerPage;
