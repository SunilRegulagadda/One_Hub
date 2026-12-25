import api from "../lib/api";

export async function getExpenseDashboard() {
  const { data } = await api.get("/expenses/dashboard");
  return data.dashboard;
}

export async function getTransactions(params) {
  const { data } = await api.get("/expenses/transactions", { params });
  return data;
}

export async function createTransaction(transaction) {
  const { data } = await api.post("/expenses/transactions", transaction);
  return data.transaction;
}

export async function updateTransaction(id, transaction) {
  const { data } = await api.put(`/expenses/transactions/${id}`, transaction);
  return data.transaction;
}

export async function deleteTransaction(id) {
  const { data } = await api.delete(`/expenses/transactions/${id}`);
  return data;
}

export async function getBudgets(params) {
  const { data } = await api.get("/expenses/budgets", { params });
  return data.budgets;
}

export async function createBudget(budget) {
  const { data } = await api.post("/expenses/budgets", budget);
  return data.budget;
}

export async function updateBudget(id, budget) {
  const { data } = await api.put(`/expenses/budgets/${id}`, budget);
  return data.budget;
}

export async function deleteBudget(id) {
  const { data } = await api.delete(`/expenses/budgets/${id}`);
  return data;
}

export async function getMonthlyReport(year) {
  const { data } = await api.get("/expenses/reports/monthly", { params: { year } });
  return data.report;
}

export async function getCategoryReport(params) {
  const { data } = await api.get("/expenses/reports/categories", { params });
  return data.report;
}
