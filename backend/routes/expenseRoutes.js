const express = require("express");
const authenticate = require("../middleware/authenticate");
const expenseController = require("../controllers/expenseController");

const router = express.Router();

router.use(authenticate);

router.get("/dashboard", expenseController.getDashboard);
router.get("/reports/monthly", expenseController.getMonthlyReport);
router.get("/reports/categories", expenseController.getCategoryReport);

router.route("/transactions")
  .post(expenseController.createTransaction)
  .get(expenseController.listTransactions);
router.route("/transactions/:id")
  .get(expenseController.getTransaction)
  .put(expenseController.updateTransaction)
  .delete(expenseController.deleteTransaction);

router.route("/budgets")
  .post(expenseController.createBudget)
  .get(expenseController.listBudgets);
router.route("/budgets/:id")
  .put(expenseController.updateBudget)
  .delete(expenseController.deleteBudget);

module.exports = router;
