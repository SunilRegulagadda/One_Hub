const mongoose = require("mongoose");
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");

const transactionFields = new Set([
  "title",
  "amount",
  "type",
  "category",
  "description",
  "transactionDate"
]);
const budgetFields = new Set(["category", "monthlyLimit", "month", "year"]);

function httpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function assertObjectBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw httpError(400, "A JSON object is required.");
  }
}

function assertAllowedFields(body, allowedFields) {
  for (const field of Object.keys(body)) {
    if (!allowedFields.has(field)) {
      throw httpError(400, `The ${field} field is not allowed.`);
    }
  }
}

function parseAmount(amount, label = "Amount") {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    throw httpError(400, `${label} must be a number greater than zero.`);
  }
  return amount;
}

function parseTransactionDate(value) {
  if (typeof value !== "string" || !value.trim()) {
    throw httpError(400, "Transaction date is required.");
  }

  const dateOnlyMatch = /^(\d{4}-\d{2}-\d{2})$/.exec(value);
  const date = new Date(dateOnlyMatch ? `${value}T00:00:00.000Z` : value);

  if (Number.isNaN(date.getTime())) {
    throw httpError(400, "Transaction date must be a valid date.");
  }

  if (dateOnlyMatch && date.toISOString().slice(0, 10) !== dateOnlyMatch[1]) {
    throw httpError(400, "Transaction date must be a valid calendar date.");
  }

  return date;
}

function validateTransaction(body, partial = false) {
  assertObjectBody(body);
  assertAllowedFields(body, transactionFields);

  const requiredFields = ["title", "amount", "type", "category", "transactionDate"];
  if (!partial) {
    for (const field of requiredFields) {
      if (body[field] === undefined || body[field] === null || body[field] === "") {
        throw httpError(400, `${field} is required.`);
      }
    }
  }

  if (partial && Object.keys(body).length === 0) {
    throw httpError(400, "At least one transaction field must be provided.");
  }

  const result = {};
  if (body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 120) {
      throw httpError(400, "Title must be between 1 and 120 characters.");
    }
    result.title = body.title.trim();
  }

  if (body.amount !== undefined) {
    result.amount = parseAmount(body.amount);
  }

  if (body.type !== undefined) {
    if (!["income", "expense"].includes(body.type)) {
      throw httpError(400, "Type must be either income or expense.");
    }
    result.type = body.type;
  }

  if (body.category !== undefined) {
    if (
      typeof body.category !== "string" ||
      !body.category.trim() ||
      body.category.trim().length > 60
    ) {
      throw httpError(400, "Category must be between 1 and 60 characters.");
    }
    result.category = body.category.trim();
  }

  if (body.description !== undefined) {
    if (typeof body.description !== "string" || body.description.trim().length > 500) {
      throw httpError(400, "Description must not exceed 500 characters.");
    }
    result.description = body.description.trim();
  }

  if (body.transactionDate !== undefined) {
    result.transactionDate = parseTransactionDate(body.transactionDate);
  }

  return result;
}

function parseInteger(value, label, min, max) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw httpError(400, `${label} must be an integer between ${min} and ${max}.`);
  }
  return number;
}

function parsePeriod(monthValue, yearValue, defaultsToCurrent = true) {
  if (monthValue === undefined && yearValue === undefined && defaultsToCurrent) {
    const now = new Date();
    return { month: now.getUTCMonth() + 1, year: now.getUTCFullYear() };
  }

  if (monthValue === undefined || yearValue === undefined) {
    throw httpError(400, "Both month and year are required together.");
  }

  return {
    month: parseInteger(monthValue, "Month", 1, 12),
    year: parseInteger(yearValue, "Year", 1900, 9999)
  };
}

function periodRange(month, year) {
  return {
    start: new Date(Date.UTC(year, month - 1, 1)),
    end: new Date(Date.UTC(year, month, 1))
  };
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function userObjectId(userId) {
  return new mongoose.Types.ObjectId(userId);
}

function transactionTotalsStages(match) {
  return [
    { $match: match },
    {
      $group: {
        _id: null,
        totalIncome: {
          $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] }
        },
        totalExpenses: {
          $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] }
        },
        transactionCount: { $sum: 1 }
      }
    }
  ];
}

async function getBudgetsForPeriod(userId, period) {
  await Budget.init();
  const { start, end } = periodRange(period.month, period.year);
  const [budgets, spending] = await Promise.all([
    Budget.find({ userId, month: period.month, year: period.year })
      .sort({ category: 1 })
      .lean(),
    Transaction.aggregate([
      {
        $match: {
          userId: userObjectId(userId),
          type: "expense",
          transactionDate: { $gte: start, $lt: end }
        }
      },
      {
        $group: {
          _id: "$category",
          spent: { $sum: "$amount" }
        }
      }
    ])
  ]);
  const spendingByCategory = new Map(spending.map((item) => [item._id, item.spent]));

  return budgets.map((budget) => {
    const spent = roundMoney(spendingByCategory.get(budget.category) || 0);
    const remaining = roundMoney(budget.monthlyLimit - spent);
    const percentUsed = roundMoney((spent / budget.monthlyLimit) * 100);

    return {
      ...budget,
      spent,
      remaining,
      percentUsed,
      status: percentUsed >= 100 ? "exceeded" : percentUsed >= 80 ? "approaching" : "within-limit"
    };
  });
}

function parseTransactionQuery(query) {
  const filter = {};
  if (query.type !== undefined) {
    if (!["income", "expense"].includes(query.type)) {
      throw httpError(400, "Type filter must be either income or expense.");
    }
    filter.type = query.type;
  }

  if (query.category !== undefined && query.category !== "") {
    if (typeof query.category !== "string" || query.category.length > 60) {
      throw httpError(400, "Category filter must not exceed 60 characters.");
    }
    filter.category = query.category;
  }

  if (query.search !== undefined && query.search !== "") {
    if (typeof query.search !== "string" || query.search.trim().length > 100) {
      throw httpError(400, "Search must not exceed 100 characters.");
    }
    const escapedSearch = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.title = { $regex: escapedSearch, $options: "i" };
  }

  if (
    (query.startDate !== undefined && query.startDate !== "") ||
    (query.endDate !== undefined && query.endDate !== "")
  ) {
    const dateFilter = {};
    if (query.startDate !== undefined && query.startDate !== "") {
      dateFilter.$gte = parseTransactionDate(query.startDate);
    }
    if (query.endDate !== undefined && query.endDate !== "") {
      const endDate = parseTransactionDate(query.endDate);
      if (/^\d{4}-\d{2}-\d{2}$/.test(query.endDate)) {
        endDate.setUTCHours(23, 59, 59, 999);
      }
      dateFilter.$lte = endDate;
    }
    if (dateFilter.$gte && dateFilter.$lte && dateFilter.$gte > dateFilter.$lte) {
      throw httpError(400, "Start date must be on or before end date.");
    }
    if (dateFilter.$gte || dateFilter.$lte) {
      filter.transactionDate = dateFilter;
    }
  }

  return filter;
}

async function createTransaction(userId, body) {
  const transaction = await Transaction.create({
    ...validateTransaction(body),
    userId
  });
  return transaction;
}

async function listTransactions(userId, query) {
  const filter = {
    userId,
    ...parseTransactionQuery(query)
  };
  const page = parseInteger(query.page === undefined ? 1 : query.page, "Page", 1, 1000000);
  const limit = parseInteger(query.limit === undefined ? 25 : query.limit, "Limit", 1, 100);
  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ transactionDate: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Transaction.countDocuments(filter)
  ]);

  return {
    transactions,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  };
}

async function getTransaction(userId, transactionId) {
  if (!mongoose.isValidObjectId(transactionId)) {
    throw httpError(400, "Transaction ID is invalid.");
  }
  const transaction = await Transaction.findOne({ _id: transactionId, userId });
  if (!transaction) {
    throw httpError(404, "Transaction not found.");
  }
  return transaction;
}

async function updateTransaction(userId, transactionId, body) {
  if (!mongoose.isValidObjectId(transactionId)) {
    throw httpError(400, "Transaction ID is invalid.");
  }
  const updates = validateTransaction(body, true);
  const transaction = await Transaction.findOneAndUpdate(
    { _id: transactionId, userId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!transaction) {
    throw httpError(404, "Transaction not found.");
  }
  return transaction;
}

async function deleteTransaction(userId, transactionId) {
  if (!mongoose.isValidObjectId(transactionId)) {
    throw httpError(400, "Transaction ID is invalid.");
  }
  const transaction = await Transaction.findOneAndDelete({ _id: transactionId, userId });
  if (!transaction) {
    throw httpError(404, "Transaction not found.");
  }
}

async function getDashboard(userId) {
  const now = new Date();
  const currentPeriod = { month: now.getUTCMonth() + 1, year: now.getUTCFullYear() };
  const { start: currentStart, end: currentEnd } = periodRange(
    currentPeriod.month,
    currentPeriod.year
  );
  const monthlyStart = new Date(Date.UTC(
    currentPeriod.year,
    currentPeriod.month - 1 - 5,
    1
  ));
  const userIdObject = userObjectId(userId);

  const [totalsResult, currentResult, monthlyResult, recentTransactions, budgetOverview] =
    await Promise.all([
      Transaction.aggregate(transactionTotalsStages({ userId: userIdObject })),
      Transaction.aggregate(transactionTotalsStages({
        userId: userIdObject,
        transactionDate: { $gte: currentStart, $lt: currentEnd }
      })),
      Transaction.aggregate([
        {
          $match: {
            userId: userIdObject,
            transactionDate: { $gte: monthlyStart, $lt: currentEnd }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: "$transactionDate" },
              month: { $month: "$transactionDate" }
            },
            totalIncome: {
              $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] }
            },
            totalExpenses: {
              $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] }
            }
          }
        }
      ]),
      Transaction.find({ userId })
        .sort({ transactionDate: -1, _id: -1 })
        .limit(8),
      getBudgetsForPeriod(userId, currentPeriod)
    ]);

  const monthlyByKey = new Map(monthlyResult.map((item) => [
    `${item._id.year}-${item._id.month}`,
    item
  ]));
  const monthlySummaries = Array.from({ length: 6 }, (_value, index) => {
    const date = new Date(Date.UTC(currentPeriod.year, currentPeriod.month - 1 - 5 + index, 1));
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    const monthSummary = monthlyByKey.get(`${year}-${month}`) || {};

    return {
      year,
      month,
      label: `${year}-${String(month).padStart(2, "0")}`,
      totalIncome: roundMoney(monthSummary.totalIncome || 0),
      totalExpenses: roundMoney(monthSummary.totalExpenses || 0)
    };
  });

  const totals = totalsResult[0] || {};
  const current = currentResult[0] || {};
  const totalIncome = roundMoney(totals.totalIncome || 0);
  const totalExpenses = roundMoney(totals.totalExpenses || 0);
  const monthIncome = roundMoney(current.totalIncome || 0);
  const monthExpenses = roundMoney(current.totalExpenses || 0);

  return {
    totals: {
      totalIncome,
      totalExpenses,
      currentBalance: roundMoney(totalIncome - totalExpenses),
      transactionCount: totals.transactionCount || 0
    },
    currentMonth: {
      ...currentPeriod,
      totalIncome: monthIncome,
      totalExpenses: monthExpenses,
      balance: roundMoney(monthIncome - monthExpenses),
      transactionCount: current.transactionCount || 0
    },
    monthlySummaries,
    recentTransactions,
    budgetOverview
  };
}

async function createBudget(userId, body) {
  const values = validateBudget(body);
  await Budget.init();
  try {
    return await Budget.create({ ...values, userId });
  } catch (error) {
    if (error && error.code === 11000) {
      throw httpError(409, "A budget for this category and month already exists.");
    }
    throw error;
  }
}

function validateBudget(body, partial = false) {
  assertObjectBody(body);
  assertAllowedFields(body, budgetFields);

  const requiredFields = ["category", "monthlyLimit", "month", "year"];
  if (!partial) {
    for (const field of requiredFields) {
      if (body[field] === undefined || body[field] === null || body[field] === "") {
        throw httpError(400, `${field} is required.`);
      }
    }
  }
  if (partial && Object.keys(body).length === 0) {
    throw httpError(400, "At least one budget field must be provided.");
  }

  const result = {};
  if (body.category !== undefined) {
    if (
      typeof body.category !== "string" ||
      !body.category.trim() ||
      body.category.trim().length > 60
    ) {
      throw httpError(400, "Category must be between 1 and 60 characters.");
    }
    result.category = body.category.trim();
  }
  if (body.monthlyLimit !== undefined) {
    result.monthlyLimit = parseAmount(body.monthlyLimit, "Monthly limit");
  }
  if (body.month !== undefined) {
    result.month = parseInteger(body.month, "Month", 1, 12);
  }
  if (body.year !== undefined) {
    result.year = parseInteger(body.year, "Year", 1900, 9999);
  }
  return result;
}

async function listBudgets(userId, query) {
  const period = parsePeriod(query.month, query.year);
  return getBudgetsForPeriod(userId, period);
}

async function updateBudget(userId, budgetId, body) {
  if (!mongoose.isValidObjectId(budgetId)) {
    throw httpError(400, "Budget ID is invalid.");
  }
  const updates = validateBudget(body, true);
  await Budget.init();
  try {
    const budget = await Budget.findOneAndUpdate(
      { _id: budgetId, userId },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!budget) {
      throw httpError(404, "Budget not found.");
    }
    return budget;
  } catch (error) {
    if (error && error.code === 11000) {
      throw httpError(409, "A budget for this category and month already exists.");
    }
    throw error;
  }
}

async function deleteBudget(userId, budgetId) {
  if (!mongoose.isValidObjectId(budgetId)) {
    throw httpError(400, "Budget ID is invalid.");
  }
  const budget = await Budget.findOneAndDelete({ _id: budgetId, userId });
  if (!budget) {
    throw httpError(404, "Budget not found.");
  }
}

async function getMonthlyReport(userId, query) {
  const year = parseInteger(
    query.year === undefined ? new Date().getUTCFullYear() : query.year,
    "Year",
    1900,
    9999
  );
  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year + 1, 0, 1));
  const results = await Transaction.aggregate([
    {
      $match: {
        userId: userObjectId(userId),
        transactionDate: { $gte: start, $lt: end }
      }
    },
    {
      $group: {
        _id: { month: { $month: "$transactionDate" } },
        totalIncome: {
          $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] }
        },
        totalExpenses: {
          $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] }
        },
        transactionCount: { $sum: 1 }
      }
    }
  ]);
  const byMonth = new Map(results.map((item) => [item._id.month, item]));
  const months = Array.from({ length: 12 }, (_value, index) => {
    const month = index + 1;
    const result = byMonth.get(month) || {};
    const totalIncome = roundMoney(result.totalIncome || 0);
    const totalExpenses = roundMoney(result.totalExpenses || 0);

    return {
      year,
      month,
      label: new Date(Date.UTC(year, index, 1)).toLocaleString("en", {
        month: "short",
        timeZone: "UTC"
      }),
      totalIncome,
      totalExpenses,
      balance: roundMoney(totalIncome - totalExpenses),
      transactionCount: result.transactionCount || 0
    };
  });

  return { year, months };
}

async function getCategoryReport(userId, query) {
  const period = parsePeriod(query.month, query.year);
  const { start, end } = periodRange(period.month, period.year);
  const results = await Transaction.aggregate([
    {
      $match: {
        userId: userObjectId(userId),
        type: "expense",
        transactionDate: { $gte: start, $lt: end }
      }
    },
    {
      $group: {
        _id: "$category",
        total: { $sum: "$amount" },
        transactionCount: { $sum: 1 }
      }
    },
    { $sort: { total: -1, _id: 1 } }
  ]);
  const totalExpenses = roundMoney(results.reduce((sum, item) => sum + item.total, 0));
  const categories = results.map((item) => {
    const total = roundMoney(item.total);
    return {
      category: item._id,
      total,
      transactionCount: item.transactionCount,
      percent: totalExpenses > 0 ? roundMoney((total / totalExpenses) * 100) : 0
    };
  });

  return { ...period, totalExpenses, categories };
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
