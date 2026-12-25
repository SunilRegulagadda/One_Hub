const expenseService = require("../services/expenseService");

async function createTransaction(req, res) {
  const transaction = await expenseService.createTransaction(req.user._id, req.body);
  return res.status(201).json({ transaction });
}

async function listTransactions(req, res) {
  const result = await expenseService.listTransactions(req.user._id, req.query);
  return res.status(200).json(result);
}

async function getTransaction(req, res) {
  const transaction = await expenseService.getTransaction(req.user._id, req.params.id);
  return res.status(200).json({ transaction });
}

async function updateTransaction(req, res) {
  const transaction = await expenseService.updateTransaction(
    req.user._id,
    req.params.id,
    req.body
  );
  return res.status(200).json({ transaction });
}

async function deleteTransaction(req, res) {
  await expenseService.deleteTransaction(req.user._id, req.params.id);
  return res.status(200).json({ message: "Transaction deleted." });
}

async function getDashboard(req, res) {
  const dashboard = await expenseService.getDashboard(req.user._id);
  return res.status(200).json({ dashboard });
}

async function createBudget(req, res) {
  const budget = await expenseService.createBudget(req.user._id, req.body);
  return res.status(201).json({ budget });
}

async function listBudgets(req, res) {
  const budgets = await expenseService.listBudgets(req.user._id, req.query);
  return res.status(200).json({ budgets });
}

async function updateBudget(req, res) {
  const budget = await expenseService.updateBudget(req.user._id, req.params.id, req.body);
  return res.status(200).json({ budget });
}

async function deleteBudget(req, res) {
  await expenseService.deleteBudget(req.user._id, req.params.id);
  return res.status(200).json({ message: "Budget deleted." });
}

async function getMonthlyReport(req, res) {
  const report = await expenseService.getMonthlyReport(req.user._id, req.query);
  return res.status(200).json({ report });
}

async function getCategoryReport(req, res) {
  const report = await expenseService.getCategoryReport(req.user._id, req.query);
  return res.status(200).json({ report });
}

module.exports = {
  createBudget,
  createTransaction,
  deleteBudget,
  deleteTransaction,
  getCategoryReport,
  getDashboard,
  getMonthlyReport,
  getTransaction,
  listBudgets,
  listTransactions,
  updateBudget,
  updateTransaction
};
