const mongoose = require("mongoose");
const ShoppingItem = require("../models/ShoppingItem");
const ShoppingList = require("../models/ShoppingList");

const listStatuses = ["Active", "Completed", "Archived"];
const listFields = new Set(["name", "description", "shoppingDate", "status"]);
const itemFields = new Set(["name", "quantity", "unitPrice", "purchased", "category", "notes"]);
const listQueryFields = new Set(["search", "status"]);

function httpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function assertObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw httpError(400, `${label} must be a JSON object.`);
  }
}

function assertAllowedFields(value, allowedFields, label) {
  for (const field of Object.keys(value)) {
    if (!allowedFields.has(field)) {
      throw httpError(400, `The ${field} ${label} is not allowed.`);
    }
  }
}

function validateId(value, label) {
  if (!mongoose.isValidObjectId(value)) {
    throw httpError(400, `${label} is invalid.`);
  }
}

function parseShoppingDate(value) {
  if (value === null || value === "") {
    return null;
  }
  if (typeof value !== "string") {
    throw httpError(400, "Shopping date must be a valid date.");
  }
  const dateOnly = /^(\d{4}-\d{2}-\d{2})$/.exec(value);
  const date = new Date(dateOnly ? `${value}T00:00:00.000Z` : value);
  if (Number.isNaN(date.getTime()) || (dateOnly && date.toISOString().slice(0, 10) !== dateOnly[1])) {
    throw httpError(400, "Shopping date must be a valid date.");
  }
  return date;
}

function validateList(body, partial = false) {
  assertObject(body, "Request body");
  assertAllowedFields(body, listFields, "field");

  if (!partial && (typeof body.name !== "string" || !body.name.trim())) {
    throw httpError(400, "Shopping list name is required.");
  }
  if (partial && Object.keys(body).length === 0) {
    throw httpError(400, "At least one shopping list field must be provided.");
  }

  const values = {};
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim() || body.name.trim().length > 120) {
      throw httpError(400, "List name must be between 1 and 120 characters.");
    }
    values.name = body.name.trim();
  }
  if (body.description !== undefined) {
    if (typeof body.description !== "string" || body.description.trim().length > 1000) {
      throw httpError(400, "Description must not exceed 1000 characters.");
    }
    values.description = body.description.trim();
  }
  if (body.shoppingDate !== undefined) {
    values.shoppingDate = parseShoppingDate(body.shoppingDate);
  }
  if (body.status !== undefined) {
    if (!listStatuses.includes(body.status)) {
      throw httpError(400, "Status must be Active, Completed, or Archived.");
    }
    values.status = body.status;
  }
  return values;
}

function validateItem(body, partial = false) {
  assertObject(body, "Request body");
  assertAllowedFields(body, itemFields, "field");

  if (!partial && (typeof body.name !== "string" || !body.name.trim())) {
    throw httpError(400, "Item name is required.");
  }
  if (partial && Object.keys(body).length === 0) {
    throw httpError(400, "At least one item field must be provided.");
  }

  const values = {};
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim() || body.name.trim().length > 150) {
      throw httpError(400, "Item name must be between 1 and 150 characters.");
    }
    values.name = body.name.trim();
  }
  if (body.quantity !== undefined) {
    if (typeof body.quantity !== "number" || !Number.isFinite(body.quantity) || body.quantity <= 0) {
      throw httpError(400, "Quantity must be a number greater than zero.");
    }
    values.quantity = body.quantity;
  } else if (!partial) {
    throw httpError(400, "Quantity is required.");
  }
  if (body.unitPrice !== undefined) {
    if (typeof body.unitPrice !== "number" || !Number.isFinite(body.unitPrice) || body.unitPrice < 0) {
      throw httpError(400, "Unit price must be a non-negative number.");
    }
    values.unitPrice = body.unitPrice;
  }
  if (body.purchased !== undefined) {
    if (typeof body.purchased !== "boolean") {
      throw httpError(400, "Purchased must be true or false.");
    }
    values.purchased = body.purchased;
  }
  for (const [field, maximum] of [["category", 60], ["notes", 500]]) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== "string" || body[field].trim().length > maximum) {
        throw httpError(400, `${field === "category" ? "Category" : "Notes"} must not exceed ${maximum} characters.`);
      }
      values[field] = body[field].trim();
    }
  }
  return values;
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function presentSummary(source = {}) {
  const totalItems = source.totalItems || 0;
  const purchasedItems = source.purchasedItems || 0;
  const pendingItems = source.pendingItems || 0;
  return {
    totalItems,
    purchasedItems,
    pendingItems,
    estimatedCost: roundMoney(source.estimatedCost || 0),
    actualCost: roundMoney(source.actualCost || 0),
    pendingCost: roundMoney(source.pendingCost || 0),
    progress: totalItems ? Math.round((purchasedItems / totalItems) * 100) : 0
  };
}

function itemTotalsPipeline(match) {
  return [
    { $match: match },
    {
      $group: {
        _id: "$shoppingListId",
        totalItems: { $sum: 1 },
        purchasedItems: { $sum: { $cond: ["$purchased", 1, 0] } },
        pendingItems: { $sum: { $cond: ["$purchased", 0, 1] } },
        estimatedCost: { $sum: { $multiply: ["$quantity", "$unitPrice"] } },
        actualCost: {
          $sum: {
            $cond: ["$purchased", { $multiply: ["$quantity", "$unitPrice"] }, 0]
          }
        },
        pendingCost: {
          $sum: {
            $cond: ["$purchased", 0, { $multiply: ["$quantity", "$unitPrice"] }]
          }
        }
      }
    }
  ];
}

function buildListFilter(query, userId) {
  assertAllowedFields(query, listQueryFields, "query parameter");
  const filter = { userId };
  if (query.status !== undefined && query.status !== "") {
    if (!listStatuses.includes(query.status)) {
      throw httpError(400, "Shopping list status filter is invalid.");
    }
    filter.status = query.status;
  }
  if (query.search !== undefined && query.search !== "") {
    if (typeof query.search !== "string" || query.search.trim().length > 120) {
      throw httpError(400, "List search must not exceed 120 characters.");
    }
    const escaped = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.name = { $regex: escaped, $options: "i" };
  }
  return filter;
}

async function getOwnedList(userId, listId) {
  validateId(listId, "Shopping list ID");
  const list = await ShoppingList.findOne({ _id: listId, userId });
  if (!list) {
    throw httpError(404, "Shopping list not found.");
  }
  return list;
}

async function getOwnedItem(userId, itemId) {
  validateId(itemId, "Shopping item ID");
  const item = await ShoppingItem.findOne({ _id: itemId, userId });
  if (!item) {
    throw httpError(404, "Shopping item not found.");
  }
  await getOwnedList(userId, item.shoppingListId);
  return item;
}

async function getListSummary(userId, listId) {
  const ownerId = new mongoose.Types.ObjectId(userId);
  const listObjectId = new mongoose.Types.ObjectId(listId);
  const [summary] = await ShoppingItem.aggregate(itemTotalsPipeline({
    userId: ownerId,
    shoppingListId: listObjectId
  }));
  return presentSummary(summary);
}

async function createList(userId, body) {
  const values = validateList(body);
  return ShoppingList.create({ ...values, userId });
}

async function listLists(userId, query) {
  const ownerId = new mongoose.Types.ObjectId(userId);
  const lists = await ShoppingList.find(buildListFilter(query, ownerId))
    .sort({ updatedAt: -1, _id: -1 })
    .lean();
  if (!lists.length) {
    return [];
  }
  const summaries = await ShoppingItem.aggregate(itemTotalsPipeline({
    userId: ownerId,
    shoppingListId: { $in: lists.map((list) => list._id) }
  }));
  const summaryByListId = new Map(summaries.map((summary) => [summary._id.toString(), summary]));
  return lists.map((list) => ({
    ...list,
    summary: presentSummary(summaryByListId.get(list._id.toString()))
  }));
}

async function getList(userId, listId) {
  const list = await getOwnedList(userId, listId);
  const [items, summary] = await Promise.all([
    ShoppingItem.find({ userId, shoppingListId: list._id })
      .sort({ purchased: 1, createdAt: -1, _id: -1 })
      .lean(),
    getListSummary(userId, list._id)
  ]);
  return { list, items, summary };
}

async function updateList(userId, listId, body) {
  const values = validateList(body, true);
  const list = await getOwnedList(userId, listId);
  Object.assign(list, values);
  await list.save();
  return list;
}

async function deleteList(userId, listId) {
  const list = await getOwnedList(userId, listId);
  await ShoppingItem.deleteMany({ userId, shoppingListId: list._id });
  await ShoppingList.deleteOne({ _id: list._id, userId });
}

async function createItem(userId, listId, body) {
  const list = await getOwnedList(userId, listId);
  const values = validateItem(body);
  return ShoppingItem.create({
    ...values,
    userId,
    shoppingListId: list._id
  });
}

async function updateItem(userId, itemId, body) {
  const values = validateItem(body, true);
  const item = await getOwnedItem(userId, itemId);
  Object.assign(item, values);
  await item.save();
  return item;
}

async function deleteItem(userId, itemId) {
  const item = await getOwnedItem(userId, itemId);
  await ShoppingItem.deleteOne({ _id: item._id, userId, shoppingListId: item.shoppingListId });
}

async function setItemPurchased(userId, itemId, body) {
  assertObject(body, "Request body");
  assertAllowedFields(body, new Set(["purchased"]), "field");
  if (typeof body.purchased !== "boolean") {
    throw httpError(400, "Purchased must be true or false.");
  }
  const item = await getOwnedItem(userId, itemId);
  item.purchased = body.purchased;
  await item.save();
  return item;
}

async function getDashboard(userId) {
  const ownerId = new mongoose.Types.ObjectId(userId);
  const [listGroups, itemGroups] = await Promise.all([
    ShoppingList.aggregate([
      { $match: { userId: ownerId } },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]),
    ShoppingItem.aggregate(itemTotalsPipeline({ userId: ownerId }))
  ]);
  const listsByStatus = new Map(listGroups.map((group) => [group._id, group.count]));
  const allItems = itemGroups.reduce((total, group) => ({
    totalItems: total.totalItems + group.totalItems,
    purchasedItems: total.purchasedItems + group.purchasedItems,
    pendingItems: total.pendingItems + group.pendingItems,
    estimatedCost: total.estimatedCost + group.estimatedCost,
    actualCost: total.actualCost + group.actualCost,
    pendingCost: total.pendingCost + group.pendingCost
  }), {
    totalItems: 0,
    purchasedItems: 0,
    pendingItems: 0,
    estimatedCost: 0,
    actualCost: 0,
    pendingCost: 0
  });
  const totalLists = [...listsByStatus.values()].reduce((sum, count) => sum + count, 0);
  return {
    totalLists,
    activeLists: listsByStatus.get("Active") || 0,
    completedLists: listsByStatus.get("Completed") || 0,
    archivedLists: listsByStatus.get("Archived") || 0,
    ...presentSummary(allItems)
  };
}

module.exports = {
  createItem,
  createList,
  deleteItem,
  deleteList,
  getDashboard,
  getList,
  listLists,
  setItemPurchased,
  updateItem,
  updateList
};
