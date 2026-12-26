const mongoose = require("mongoose");
const Course = require("../models/Course");
const Topic = require("../models/Topic");

const courseStatuses = ["NotStarted", "InProgress", "Completed"];
const topicStatuses = ["Pending", "Completed"];
const courseFields = new Set([
  "title",
  "description",
  "category",
  "instructor",
  "platform",
  "startDate",
  "targetDate"
]);
const topicFields = new Set(["title", "description", "status", "order"]);
const courseQueryFields = new Set(["search", "category", "status"]);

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
  if (!mongoose.isObjectIdOrHexString(value)) {
    throw httpError(400, `${label} is invalid.`);
  }
}

function parseDate(value, label) {
  if (value === null || value === "") {
    return null;
  }
  if (typeof value !== "string") {
    throw httpError(400, `${label} must be a valid date.`);
  }
  const dateOnly = /^(\d{4}-\d{2}-\d{2})$/.exec(value);
  const date = new Date(dateOnly ? `${value}T00:00:00.000Z` : value);
  if (
    Number.isNaN(date.getTime()) ||
    (dateOnly && date.toISOString().slice(0, 10) !== dateOnly[1])
  ) {
    throw httpError(400, `${label} must be a valid date.`);
  }
  return date;
}

function validateText(body, field, label, maximum, values, required = false) {
  if (body[field] === undefined) {
    if (required) {
      throw httpError(400, `${label} is required.`);
    }
    return;
  }
  if (typeof body[field] !== "string") {
    throw httpError(400, `${label} must be text.`);
  }
  const value = body[field].trim();
  if ((required && !value) || value.length > maximum) {
    throw httpError(400, `${label} must be ${required ? "between 1 and " : "at most "}${maximum} characters.`);
  }
  values[field] = value;
}

function validateCourse(body, partial = false) {
  assertObject(body, "Request body");
  assertAllowedFields(body, courseFields, "field");
  if (partial && Object.keys(body).length === 0) {
    throw httpError(400, "At least one course field must be provided.");
  }

  const values = {};
  validateText(body, "title", "Title", 160, values, !partial);
  validateText(body, "description", "Description", 2000, values);
  validateText(body, "category", "Category", 60, values);
  validateText(body, "instructor", "Instructor", 120, values);
  validateText(body, "platform", "Platform", 120, values);
  for (const field of ["startDate", "targetDate"]) {
    if (body[field] !== undefined) {
      values[field] = parseDate(body[field], field === "startDate" ? "Start date" : "Target date");
    }
  }
  return values;
}

function validateTopic(body, partial = false) {
  assertObject(body, "Request body");
  assertAllowedFields(body, topicFields, "field");
  if (partial && Object.keys(body).length === 0) {
    throw httpError(400, "At least one topic field must be provided.");
  }

  const values = {};
  validateText(body, "title", "Title", 160, values, !partial);
  validateText(body, "description", "Description", 2000, values);
  if (body.status !== undefined) {
    if (!topicStatuses.includes(body.status)) {
      throw httpError(400, "Topic status must be Pending or Completed.");
    }
    values.status = body.status;
  }
  if (body.order !== undefined) {
    if (!Number.isInteger(body.order) || body.order < 0 || body.order > 1000000) {
      throw httpError(400, "Topic order must be an integer between 0 and 1000000.");
    }
    values.order = body.order;
  }
  return values;
}

function buildCourseFilter(query, userId) {
  assertAllowedFields(query, courseQueryFields, "query parameter");
  const filter = { userId };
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
    const escaped = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.title = { $regex: escaped, $options: "i" };
  }
  if (query.status !== undefined && query.status !== "") {
    if (!courseStatuses.includes(query.status)) {
      throw httpError(400, "Course status filter is invalid.");
    }
  }
  return filter;
}

function withCourseProgress(ownerId) {
  return [
    {
      $lookup: {
        from: Topic.collection.name,
        let: { courseId: "$_id" },
        pipeline: [
          {
            $match: {
              userId: ownerId,
              $expr: { $eq: ["$courseId", "$$courseId"] }
            }
          },
          {
            $group: {
              _id: null,
              totalTopics: { $sum: 1 },
              completedTopics: {
                $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] }
              }
            }
          }
        ],
        as: "topicTotals"
      }
    },
    {
      $addFields: {
        totalTopics: { $ifNull: [{ $arrayElemAt: ["$topicTotals.totalTopics", 0] }, 0] },
        completedTopics: { $ifNull: [{ $arrayElemAt: ["$topicTotals.completedTopics", 0] }, 0] }
      }
    },
    {
      $addFields: {
        progress: {
          $cond: [
            { $gt: ["$totalTopics", 0] },
            { $round: [{ $multiply: [{ $divide: ["$completedTopics", "$totalTopics"] }, 100] }, 0] },
            0
          ]
        },
        status: {
          $switch: {
            branches: [
              { case: { $eq: ["$totalTopics", 0] }, then: "NotStarted" },
              { case: { $eq: ["$completedTopics", "$totalTopics"] }, then: "Completed" },
              { case: { $gt: ["$completedTopics", 0] }, then: "InProgress" }
            ],
            default: "NotStarted"
          }
        }
      }
    },
    { $project: { topicTotals: 0 } }
  ];
}

function getDerivedCourseStatus(totalTopics, completedTopics) {
  if (!totalTopics || !completedTopics) {
    return "NotStarted";
  }
  return completedTopics === totalTopics ? "Completed" : "InProgress";
}

async function refreshCourseStatus(course) {
  const [totalTopics, completedTopics] = await Promise.all([
    Topic.countDocuments({ userId: course.userId, courseId: course._id }),
    Topic.countDocuments({ userId: course.userId, courseId: course._id, status: "Completed" })
  ]);
  course.status = getDerivedCourseStatus(totalTopics, completedTopics);
  await course.save();
}

async function getOwnedCourse(userId, courseId) {
  validateId(courseId, "Course ID");
  const course = await Course.findOne({ _id: courseId, userId });
  if (!course) {
    throw httpError(404, "Course not found.");
  }
  return course;
}

async function getOwnedTopic(userId, topicId) {
  validateId(topicId, "Topic ID");
  const topic = await Topic.findOne({ _id: topicId, userId });
  if (!topic) {
    throw httpError(404, "Topic not found.");
  }
  const course = await Course.findOne({ _id: topic.courseId, userId });
  if (!course) {
    throw httpError(404, "Topic not found.");
  }
  return { topic, course };
}

async function createCourse(userId, body) {
  const values = validateCourse(body);
  return Course.create({ ...values, userId });
}

async function listCourses(userId, query) {
  const ownerId = new mongoose.Types.ObjectId(userId);
  const filter = buildCourseFilter(query, ownerId);
  const pipeline = [
    { $match: filter },
    ...withCourseProgress(ownerId),
    ...(query.status ? [{ $match: { status: query.status } }] : []),
    { $sort: { updatedAt: -1, _id: -1 } }
  ];
  const [courses, categories] = await Promise.all([
    Course.aggregate(pipeline),
    Course.distinct("category", { userId: ownerId, category: { $nin: ["", null] } })
  ]);
  return { courses, categories: categories.sort((a, b) => a.localeCompare(b)) };
}

async function getCourse(userId, courseId) {
  validateId(courseId, "Course ID");
  const ownerId = new mongoose.Types.ObjectId(userId);
  const [course] = await Course.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(courseId), userId: ownerId } },
    ...withCourseProgress(ownerId)
  ]);
  if (!course) {
    throw httpError(404, "Course not found.");
  }
  const topics = await Topic.find({ userId: ownerId, courseId: course._id })
    .sort({ order: 1, createdAt: 1, _id: 1 })
    .lean();
  return { course, topics };
}

async function updateCourse(userId, courseId, body) {
  const values = validateCourse(body, true);
  const course = await getOwnedCourse(userId, courseId);
  Object.assign(course, values);
  await course.save();
  return (await getCourse(userId, courseId)).course;
}

async function deleteCourse(userId, courseId) {
  const course = await getOwnedCourse(userId, courseId);
  await Topic.deleteMany({ userId, courseId: course._id });
  await Course.deleteOne({ _id: course._id, userId });
}

async function createTopic(userId, courseId, body) {
  const course = await getOwnedCourse(userId, courseId);
  const values = validateTopic(body);
  if (values.order === undefined) {
    const lastTopic = await Topic.findOne({ userId, courseId: course._id })
      .sort({ order: -1 })
      .select("order")
      .lean();
    values.order = lastTopic ? lastTopic.order + 1 : 0;
  }
  const topic = await Topic.create({
    ...values,
    userId,
    courseId: course._id,
    completedAt: values.status === "Completed" ? new Date() : null
  });
  await refreshCourseStatus(course);
  return topic;
}

async function updateTopic(userId, topicId, body) {
  const values = validateTopic(body, true);
  const { topic, course } = await getOwnedTopic(userId, topicId);
  const previousStatus = topic.status;
  Object.assign(topic, values);
  if (values.status !== undefined && values.status !== previousStatus) {
    topic.completedAt = values.status === "Completed" ? new Date() : null;
  }
  await topic.save();
  await refreshCourseStatus(course);
  return topic;
}

async function deleteTopic(userId, topicId) {
  const { topic, course } = await getOwnedTopic(userId, topicId);
  await Topic.deleteOne({ _id: topic._id, userId, courseId: course._id });
  await refreshCourseStatus(course);
}

async function setTopicStatus(userId, topicId, body) {
  assertObject(body, "Request body");
  assertAllowedFields(body, new Set(["status"]), "field");
  if (!topicStatuses.includes(body.status)) {
    throw httpError(400, "Topic status must be Pending or Completed.");
  }
  const { topic, course } = await getOwnedTopic(userId, topicId);
  if (topic.status !== body.status) {
    topic.status = body.status;
    topic.completedAt = body.status === "Completed" ? new Date() : null;
    await topic.save();
    await refreshCourseStatus(course);
  }
  return topic;
}

async function getDashboard(userId) {
  const ownerId = new mongoose.Types.ObjectId(userId);
  const [courseResults, topicResults] = await Promise.all([
    Course.aggregate([
      { $match: { userId: ownerId } },
      ...withCourseProgress(ownerId),
      {
        $facet: {
          statuses: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
          recentlyUpdatedCourses: [{ $sort: { updatedAt: -1, _id: -1 } }, { $limit: 5 }]
        }
      }
    ]),
    Topic.aggregate([
      { $match: { userId: ownerId } },
      {
        $group: {
          _id: null,
          totalTopics: { $sum: 1 },
          completedTopics: {
            $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] }
          },
          pendingTopics: {
            $sum: { $cond: [{ $eq: ["$status", "Pending"] }, 1, 0] }
          }
        }
      }
    ])
  ]);

  const statuses = new Map((courseResults[0]?.statuses || []).map((item) => [item._id, item.count]));
  const topicStats = topicResults[0] || { totalTopics: 0, completedTopics: 0, pendingTopics: 0 };
  const totalCourses = [...statuses.values()].reduce((total, count) => total + count, 0);
  return {
    totalCourses,
    notStartedCourses: statuses.get("NotStarted") || 0,
    inProgressCourses: statuses.get("InProgress") || 0,
    completedCourses: statuses.get("Completed") || 0,
    totalTopics: topicStats.totalTopics,
    completedTopics: topicStats.completedTopics,
    pendingTopics: topicStats.pendingTopics,
    overallLearningProgress: topicStats.totalTopics
      ? Math.round((topicStats.completedTopics / topicStats.totalTopics) * 100)
      : 0,
    recentlyUpdatedCourses: courseResults[0]?.recentlyUpdatedCourses || []
  };
}

module.exports = {
  createCourse,
  createTopic,
  deleteCourse,
  deleteTopic,
  getCourse,
  getDashboard,
  listCourses,
  setTopicStatus,
  updateCourse,
  updateTopic
};
