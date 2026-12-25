const express = require("express");
const authenticate = require("../middleware/authenticate");
const noteController = require("../controllers/noteController");

const router = express.Router();

router.use(authenticate);

router.get("/metadata", noteController.getMetadata);
router.route("/")
  .post(noteController.createNote)
  .get(noteController.listNotes);
router.patch("/:id/pin", noteController.setPinned);
router.patch("/:id/favorite", noteController.setFavorite);
router.patch("/:id/archive", noteController.setArchived);
router.route("/:id")
  .get(noteController.getNote)
  .put(noteController.updateNote)
  .delete(noteController.deleteNote);

module.exports = router;
