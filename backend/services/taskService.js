const mongoose = require("mongoose");
const Task = require("../models/Task");

const statuses = ["Todo", "InProgress", "Completed"];
const priorities = ["Low", "Medium", "High", "Urgent"];
const taskFields = new Set(["title", "description", "category", "priority", "status", "dueDate"]);
const queryFields = new Set([
  "status",
  "priority",
  "category",
  "search",
  "overdue",
  "sortBy",
  "sortOrder",
  "page",
  "limit"
]);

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

function assertAllowedFields(value, allowedFields, label) {
  for (const field of Object.keys(value)) {
    if (!allowedFields.has(field)) {
      throw httpError(400, `The ${field} ${label} is not allowed.`);
    }
  }
}

function parseDueDate(value) {
  if (value === null || value === "") {
    return null;
  }
  if (typeof value !== "string") {
    throw httpError(400, "Due date must be a valid date.");
  }

  const dateOnlyMatch = /^(\d{4}-\d{2}-\d{2})$/.exec(value);
  const date = new Date(dateOnlyMatch ? `${value}T00:00:00.000Z` : value);
  if (Number.isNaN(date.getTime())) {
    throw httpError(400, "Due date must be a valid date.");
  }
  if (dateOnlyMatch && date.toISOString().slice(0, 10) !== dateOnlyMatch[1]) {
    throw httpError(400, "Due date must be a valid calendar date.");
  }
  return date;
}

function validateTask(body, partial = false) {
  assertObjectBody(body);
  assertAllowedFields(body, taskFields, "field");

  if (!partial && (typeof body.title !== "string" || !body.title.trim())) {
    throw httpError(400, "Task title is required.");
  }
  if (partial && Object.keys(body).length === 0) {
    throw httpError(400, "At least one task field must be provided.");
  }

  const result = {};
  if (body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 160) {
      throw httpError(400, "Title must be between 1 and 160 characters.");
    }
    result.title = body.title.trim();
  }
  if (body.description !== undefined) {
    if (body.description !== null && typeof body.description !== "string") {
      throw httpError(400, "Description must be text.");
    }
    const description = typeof body.description === "string" ? body.description.trim() : "";
    if (description.length > 2000) {
      throw httpError(400, "Description must not exceed 2000 characters.");
    }
    result.description = description;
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
  if (body.priority !== undefined) {
    if (!priorities.includes(body.priority)) {
      throw httpError(400, "Priority must be Low, Medium, High, or Urgent.");
    }
    result.priority = body.priority;
  }
  if (body.status !== undefined) {
    if (!statuses.includes(body.status)) {
      throw httpError(400, "Status must be Todo, InProgress, or Completed.");
    }
    result.status = body.status;
  }
  if (body.dueDate !== undefined) {
    result.dueDate = parseDueDate(body.dueDate);
  }

  return result;
}

function parseInteger(value, label, min, max) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw httpError(400, `${label} must be an integer between ${min} and ${max}.`);
  }
  return number;
}

function buildTaskFilter(query, userId) {
  assertAllowedFields(query, queryFields, "query parameter");
  const filter = { userId };

  if (query.status !== undefined) {
    if (!statuses.includes(query.status)) {
      throw httpError(400, "Status filter is invalid.");
    }
    filter.status = query.status;
  }
  if (query.priority !== undefined) {
    if (!priorities.includes(query.priority)) {
      throw httpError(400, "Priority filter is invalid.");
    }
    filter.priority = query.priority;
  }
  if (query.category !== undefined && query.category !== "") {
    if (typeof query.category !== "string" || query.category.trim().length > 60) {
      throw httpError(400, "Category filter must not exceed 60 characters.");
    }
    filter.category = query.category.trim();
  }
  if (query.search !== undefined && query.search !== "") {
    if (typeof query.search !== "string" || query.search.trim().length > 100) {
      throw httpError(400, "Search must not exceed 100 characters.");
    }
    const escapedSearch = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.title = { $regex: escapedSearch, $options: "i" };
  }
  if (query.overdue !== undefined) {
    if (!["true", "false"].includes(query.overdue)) {
      throw httpError(400, "Overdue filter must be true or false.");
    }
    if (query.overdue === "true") {
      const requestedStatus = filter.status;
      filter.status = { $ne: "Completed" };
      if (requestedStatus !== undefined) {
        filter.status.$eq = requestedStatus;
      }
      filter.dueDate = { $lt: startOfUtcDay() };
    }
  }

  return filter;
}

function startOfUtcDay(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function parseListOptions(query) {
  const sortBy = query.sortBy === undefined ? "createdAt" : query.sortBy;
  if (!["dueDate", "priority", "createdAt"].includes(sortBy)) {
    throw httpError(400, "Sort field must be dueDate, priority, or createdAt.");
  }

  const sortOrder = query.sortOrder === undefined
    ? (sortBy === "dueDate" ? "asc" : "desc")
    : query.sortOrder;
  if (!["asc", "desc"].includes(sortOrder)) {
    throw httpError(400, "Sort order must be asc or desc.");
  }

  return {
    sortBy,
    direction: sortOrder === "asc" ? 1 : -1,
    page: parseInteger(query.page === undefined ? "1" : query.page, "Page", 1, 1000000),
    limit: parseInteger(query.limit === undefined ? "25" : query.limit, "Limit", 1, 100)
  };
}

async function createTask(userId, body) {
  const values = validateTask(body);
  return Task.create({
    ...values,
    userId,
    completedAt: values.status === "Completed" ? new Date() : null
  });
}

async function listTasks(userId, query) {
  const filter = buildTaskFilter(query, new mongoose.Types.ObjectId(userId));
  const { sortBy, direction, page, limit } = parseListOptions(query);
  const sort = {};
  if (sortBy === "priority") {
    sort.priorityRank = direction;
  } else if (sortBy === "dueDate") {
    sort.dueDateMissing = 1;
    sort.dueDate = direction;
  } else {
    sort.createdAt = direction;
  }
  sort._id = -1;

  const pipeline = [
    { $match: filter },
    {
      $addFields: {
        priorityRank: {
          $switch: {
            branches: [
              { case: { $eq: ["$priority", "Low"] }, then: 1 },
              { case: { $eq: ["$priority", "Medium"] }, then: 2 },
              { case: { $eq: ["$priority", "High"] }, then: 3 },
              { case: { $eq: ["$priority", "Urgent"] }, then: 4 }
            ],
            default: 0
          }
        },
        dueDateMissing: { $cond: [{ $eq: [{ $ifNull: ["$dueDate", null] }, null] }, 1, 0] }
      }
    },
    { $sort: sort },
    { $skip: (page - 1) * limit },
    { $limit: limit },
    { $project: { priorityRank: 0, dueDateMissing: 0 } }
  ];

  const [tasks, total] = await Promise.all([
    Task.aggregate(pipeline),
    Task.countDocuments(filter)
  ]);
  return {
    tasks,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  };
}

async function getTask(userId, taskId) {
  if (!mongoose.isValidObjectId(taskId)) {
    throw httpError(400, "Task ID is invalid.");
  }
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    throw httpError(404, "Task not found.");
  }
  return task;
}

async function updateTask(userId, taskId, body) {
  if (!mongoose.isValidObjectId(taskId)) {
    throw httpError(400, "Task ID is invalid.");
  }
  const updates = validateTask(body, true);
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    throw httpError(404, "Task not found.");
  }

  const nextStatus = updates.status || task.status;
  if (nextStatus === "Completed") {
    updates.completedAt = task.status === "Completed"
      ? task.completedAt || new Date()
      : new Date();
  } else {
    updates.completedAt = null;
  }
  Object.assign(task, updates);
  await task.save();
  return task;
}

async function deleteTask(userId, taskId) {
  if (!mongoose.isValidObjectId(taskId)) {
    throw httpError(400, "Task ID is invalid.");
  }
  const task = await Task.findOneAndDelete({ _id: taskId, userId });
  if (!task) {
    throw httpError(404, "Task not found.");
  }
}

async function getDashboard(userId) {
  const ownerId = new mongoose.Types.ObjectId(userId);
  const todayStart = startOfUtcDay();
  const tomorrowStart = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
  const baseFilter = { userId: ownerId };
  const activeFilter = { ...baseFilter, status: { $ne: "Completed" } };
  const [
    totalTasks,
    pendingTasks,
    inProgressTasks,
    completedTasks,
    overdueTasks,
    dueTodayTasks,
    upcomingTasks
  ] = await Promise.all([
    Task.countDocuments(baseFilter),
    Task.countDocuments({ ...baseFilter, status: "Todo" }),
    Task.countDocuments({ ...baseFilter, status: "InProgress" }),
    Task.countDocuments({ ...baseFilter, status: "Completed" }),
    Task.countDocuments({ ...activeFilter, dueDate: { $lt: todayStart } }),
    Task.countDocuments({
      ...activeFilter,
      dueDate: { $gte: todayStart, $lt: tomorrowStart }
    }),
    Task.find({ ...activeFilter, dueDate: { $gte: tomorrowStart } })
      .sort({ dueDate: 1, _id: 1 })
      .limit(5)
      .lean()
  ]);

  return {
    totalTasks,
    pendingTasks,
    inProgressTasks,
    completedTasks,
    overdueTasks,
    dueTodayTasks,
    upcomingTasks
  };
}

module.exports = {
  createTask,
  deleteTask,
  getDashboard,
  getTask,
  listTasks,
  updateTask
};
