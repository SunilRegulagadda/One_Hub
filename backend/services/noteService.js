const mongoose = require("mongoose");
const Note = require("../models/Note");

const noteFields = new Set(["title", "content", "category", "tags", "isPinned", "isFavorite", "isArchived"]);
const queryFields = new Set([
  "search",
  "category",
  "tag",
  "isPinned",
  "isFavorite",
  "isArchived",
  "sortBy",
  "sortOrder",
  "page",
  "limit"
]);
const flagFields = new Set(["isPinned", "isFavorite", "isArchived"]);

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

function normalizeTags(values) {
  if (!Array.isArray(values)) {
    throw httpError(400, "Tags must be an array of strings.");
  }
  if (values.some((value) => typeof value !== "string")) {
    throw httpError(400, "Each tag must be text.");
  }
  const tags = [...new Set(values.map((value) => value.trim().toLowerCase()).filter(Boolean))];
  if (tags.length > 30 || tags.some((tag) => tag.length > 40)) {
    throw httpError(400, "Use at most 30 tags, each no longer than 40 characters.");
  }
  return tags;
}

function validateNote(body, partial = false) {
  assertObject(body, "Request body");
  assertAllowedFields(body, noteFields, "field");

  if (!partial && (typeof body.title !== "string" || !body.title.trim())) {
    throw httpError(400, "Note title is required.");
  }
  if (partial && Object.keys(body).length === 0) {
    throw httpError(400, "At least one note field must be provided.");
  }

  const values = {};
  if (body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 180) {
      throw httpError(400, "Title must be between 1 and 180 characters.");
    }
    values.title = body.title.trim();
  }
  if (body.content !== undefined) {
    if (typeof body.content !== "string" || body.content.length > 100000) {
      throw httpError(400, "Note content must be text and no longer than 100000 characters.");
    }
    values.content = body.content;
  }
  if (body.category !== undefined) {
    if (body.category !== null && typeof body.category !== "string") {
      throw httpError(400, "Category must be text.");
    }
    const category = typeof body.category === "string" ? body.category.trim() : "";
    if (category.length > 60) {
      throw httpError(400, "Category must not exceed 60 characters.");
    }
    values.category = category;
  }
  if (body.tags !== undefined) {
    values.tags = normalizeTags(body.tags);
  }
  for (const field of ["isPinned", "isFavorite", "isArchived"]) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== "boolean") {
        throw httpError(400, `${field} must be true or false.`);
      }
      values[field] = body[field];
    }
  }
  return values;
}

function parseBoolean(value, label) {
  if (value === "true") {
    return true;
  }
  if (value === "false") {
    return false;
  }
  throw httpError(400, `${label} must be true or false.`);
}

function parseInteger(value, label, min, max) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw httpError(400, `${label} must be an integer between ${min} and ${max}.`);
  }
  return number;
}

function buildFilter(query, userId) {
  assertAllowedFields(query, queryFields, "query parameter");
  const filter = { userId };
  filter.isArchived = query.isArchived === undefined
    ? false
    : parseBoolean(query.isArchived, "isArchived");

  if (query.isPinned !== undefined) {
    filter.isPinned = parseBoolean(query.isPinned, "isPinned");
  }
  if (query.isFavorite !== undefined) {
    filter.isFavorite = parseBoolean(query.isFavorite, "isFavorite");
  }
  if (query.category !== undefined && query.category !== "") {
    if (typeof query.category !== "string" || query.category.trim().length > 60) {
      throw httpError(400, "Category filter must not exceed 60 characters.");
    }
    filter.category = query.category.trim();
  }
  if (query.tag !== undefined && query.tag !== "") {
    if (typeof query.tag !== "string" || query.tag.trim().length > 40) {
      throw httpError(400, "Tag filter must not exceed 40 characters.");
    }
    filter.tags = query.tag.trim().toLowerCase();
  }
  if (query.search !== undefined && query.search !== "") {
    if (typeof query.search !== "string" || query.search.trim().length > 150) {
      throw httpError(400, "Search must not exceed 150 characters.");
    }
    const escapedSearch = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const search = { $regex: escapedSearch, $options: "i" };
    filter.$or = [{ title: search }, { content: search }];
  }

  return filter;
}

function parseListOptions(query) {
  const sortBy = query.sortBy === undefined ? "updatedAt" : query.sortBy;
  if (!["createdAt", "updatedAt"].includes(sortBy)) {
    throw httpError(400, "Sort field must be createdAt or updatedAt.");
  }
  const sortOrder = query.sortOrder === undefined ? "desc" : query.sortOrder;
  if (!["asc", "desc"].includes(sortOrder)) {
    throw httpError(400, "Sort order must be asc or desc.");
  }
  return {
    sortBy,
    direction: sortOrder === "asc" ? 1 : -1,
    page: parseInteger(query.page === undefined ? "1" : query.page, "Page", 1, 1000000),
    limit: parseInteger(query.limit === undefined ? "50" : query.limit, "Limit", 1, 100)
  };
}

function assertNoteId(noteId) {
  if (!mongoose.isValidObjectId(noteId)) {
    throw httpError(400, "Note ID is invalid.");
  }
}

async function createNote(userId, body) {
  const values = validateNote(body);
  return Note.create({ ...values, userId });
}

async function listNotes(userId, query) {
  const filter = buildFilter(query, new mongoose.Types.ObjectId(userId));
  const { sortBy, direction, page, limit } = parseListOptions(query);
  const sort = { isPinned: -1, [sortBy]: direction, _id: -1 };
  const [notes, total] = await Promise.all([
    Note.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Note.countDocuments(filter)
  ]);
  return {
    notes,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  };
}

async function getNote(userId, noteId) {
  assertNoteId(noteId);
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) {
    throw httpError(404, "Note not found.");
  }
  return note;
}

async function updateNote(userId, noteId, body) {
  assertNoteId(noteId);
  const values = validateNote(body, true);
  const note = await Note.findOneAndUpdate(
    { _id: noteId, userId },
    { $set: values },
    { new: true, runValidators: true }
  );
  if (!note) {
    throw httpError(404, "Note not found.");
  }
  return note;
}

async function setNoteFlag(userId, noteId, flag, body) {
  assertNoteId(noteId);
  assertObject(body, "Request body");
  if (!flagFields.has(flag)) {
    throw httpError(400, "A valid note flag is required.");
  }
  assertAllowedFields(body, new Set([flag]), "field");
  if (typeof body[flag] !== "boolean") {
    throw httpError(400, "A valid note flag and boolean value are required.");
  }
  const note = await Note.findOneAndUpdate(
    { _id: noteId, userId },
    { $set: { [flag]: body[flag] } },
    { new: true, runValidators: true }
  );
  if (!note) {
    throw httpError(404, "Note not found.");
  }
  return note;
}

async function deleteNote(userId, noteId) {
  assertNoteId(noteId);
  const note = await Note.findOneAndDelete({ _id: noteId, userId });
  if (!note) {
    throw httpError(404, "Note not found.");
  }
}

async function getMetadata(userId) {
  const [categories, tags] = await Promise.all([
    Note.distinct("category", { userId, category: { $nin: ["", null] } }),
    Note.distinct("tags", { userId })
  ]);
  return {
    categories: categories.sort((left, right) => left.localeCompare(right)),
    tags: tags.filter(Boolean).sort((left, right) => left.localeCompare(right))
  };
}

module.exports = {
  createNote,
  deleteNote,
  getMetadata,
  getNote,
  listNotes,
  setNoteFlag,
  updateNote
};
