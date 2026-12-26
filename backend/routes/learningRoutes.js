const express = require("express");
const authenticate = require("../middleware/authenticate");
const learningController = require("../controllers/learningController");

const router = express.Router();

router.use(authenticate);

router.get("/dashboard", learningController.getDashboard);
router.route("/courses")
  .post(learningController.createCourse)
  .get(learningController.listCourses);
router.route("/courses/:id")
  .get(learningController.getCourse)
  .put(learningController.updateCourse)
  .delete(learningController.deleteCourse);
router.post("/courses/:courseId/topics", learningController.createTopic);
router.put("/topics/:id", learningController.updateTopic);
router.delete("/topics/:id", learningController.deleteTopic);
router.patch("/topics/:id/status", learningController.setTopicStatus);

module.exports = router;
