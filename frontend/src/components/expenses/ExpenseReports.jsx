import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import formatAmount from "../../lib/formatAmount";

const categoryColors = ["#4c8059", "#8298c6", "#d39a67", "#70a9a4", "#b781a2", "#b5a24f", "#84938a"];

function ExpenseReports({ monthlyReport, categoryReport, period, reportYear, onReportYearChange, loading }) {
  const hasMonthlyActivity = monthlyReport?.months.some(
    (item) => item.totalIncome > 0 || item.totalExpenses > 0
  );

  return (
    <section className="expense-reports-section" id="reports">
      <div className="expense-section-heading report-heading">
        <div>
          <p className="expense-eyebrow">YOUR MONEY, IN CONTEXT</p>
          <h2>Reports</h2>
          <p className="expense-section-description">Understand monthly trends and category spending.</p>
        </div>
        <label className="expense-field report-year-field">
          <span>Report year</span>
          <select value={reportYear} onChange={(event) => onReportYearChange(Number(event.target.value))}>
            {Array.from({ length: 5 }, (_value, index) => {
              const year = new Date().getFullYear() - index;
              return <option key={year} value={year}>{year}</option>;
            })}
          </select>
        </label>
      </div>

      {loading ? (
        <div className="expense-panel expense-inline-state"><span className="expense-spinner" /> Loading reports…</div>
      ) : (
        <div className="expense-report-grid">
          <article className="expense-panel chart-panel">
            <div className="chart-heading">
              <div>
                <h3>Income vs expenses</h3>
                <p>Monthly totals for {monthlyReport?.year}</p>
              </div>
            </div>
            {hasMonthlyActivity ? (
              <div className="expense-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyReport.months} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="#edf0ec" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#829087" }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#829087" }} tickFormatter={formatAmount} />
                    <Tooltip formatter={(value) => formatAmount(value)} />
                    <Legend />
                    <Bar dataKey="totalIncome" name="Income" fill="#5c9467" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="totalExpenses" name="Expenses" fill="#d28a75" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="expense-empty-state chart-empty">
                <strong>No monthly activity for {monthlyReport?.year}</strong>
                <p>Transactions will appear here when you record them.</p>
              </div>
            )}
          </article>

          <article className="expense-panel chart-panel">
            <div className="chart-heading">
              <div>
                <h3>Spending by category</h3>
                <p>{new Date(Date.UTC(period.year, period.month - 1, 1)).toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC"
                })}</p>
              </div>
              <strong className="chart-total">{formatAmount(categoryReport?.totalExpenses || 0)}</strong>
            </div>
            {categoryReport?.categories.length ? (
              <div className="expense-chart category-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryReport.categories}
                      dataKey="total"
                      nameKey="category"
                      innerRadius={55}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {categoryReport.categories.map((item, index) => (
                        <Cell key={item.category} fill={categoryColors[index % categoryColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatAmount(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="expense-empty-state chart-empty">
                <strong>No expenses this month</strong>
                <p>Category totals appear after you add expenses.</p>
              </div>
            )}
          </article>
        </div>
      )}
    </section>
  );
}

export default ExpenseReports;
