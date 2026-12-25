const taskService = require("../services/taskService");

async function createTask(req, res) {
  const task = await taskService.createTask(req.user._id, req.body);
  return res.status(201).json({ task });
}

async function listTasks(req, res) {
  const result = await taskService.listTasks(req.user._id, req.query);
  return res.status(200).json(result);
}

async function getTask(req, res) {
  const task = await taskService.getTask(req.user._id, req.params.id);
  return res.status(200).json({ task });
}

async function updateTask(req, res) {
  const task = await taskService.updateTask(req.user._id, req.params.id, req.body);
  return res.status(200).json({ task });
}

async function deleteTask(req, res) {
  await taskService.deleteTask(req.user._id, req.params.id);
  return res.status(200).json({ message: "Task deleted." });
}

async function getDashboard(req, res) {
  const dashboard = await taskService.getDashboard(req.user._id);
  return res.status(200).json({ dashboard });
}

module.exports = {
  createTask,
  deleteTask,
  getDashboard,
  getTask,
  listTasks,
  updateTask
};
