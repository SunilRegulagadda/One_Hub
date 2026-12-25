const express = require("express");
const authenticate = require("../middleware/authenticate");
const taskController = require("../controllers/taskController");

const router = express.Router();

router.use(authenticate);

router.get("/dashboard", taskController.getDashboard);
router.route("/")
  .post(taskController.createTask)
  .get(taskController.listTasks);
router.route("/:id")
  .get(taskController.getTask)
  .put(taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;
