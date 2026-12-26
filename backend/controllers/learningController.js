const learningService = require("../services/learningService");

async function getDashboard(req, res) {
  const dashboard = await learningService.getDashboard(req.user._id);
  return res.status(200).json({ dashboard });
}

async function createCourse(req, res) {
  const course = await learningService.createCourse(req.user._id, req.body);
  return res.status(201).json({ course });
}

async function listCourses(req, res) {
  const result = await learningService.listCourses(req.user._id, req.query);
  return res.status(200).json(result);
}

async function getCourse(req, res) {
  const result = await learningService.getCourse(req.user._id, req.params.id);
  return res.status(200).json(result);
}

async function updateCourse(req, res) {
  const course = await learningService.updateCourse(req.user._id, req.params.id, req.body);
  return res.status(200).json({ course });
}

async function deleteCourse(req, res) {
  await learningService.deleteCourse(req.user._id, req.params.id);
  return res.status(200).json({ message: "Course and its topics deleted." });
}

async function createTopic(req, res) {
  const topic = await learningService.createTopic(req.user._id, req.params.courseId, req.body);
  return res.status(201).json({ topic });
}

async function updateTopic(req, res) {
  const topic = await learningService.updateTopic(req.user._id, req.params.id, req.body);
  return res.status(200).json({ topic });
}

async function deleteTopic(req, res) {
  await learningService.deleteTopic(req.user._id, req.params.id);
  return res.status(200).json({ message: "Topic deleted." });
}

async function setTopicStatus(req, res) {
  const topic = await learningService.setTopicStatus(req.user._id, req.params.id, req.body);
  return res.status(200).json({ topic });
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
