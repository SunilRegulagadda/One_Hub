const express = require("express");
const authenticate = require("../middleware/authenticate");
const {
  getCurrentUser,
  login,
  logout,
  register
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, getCurrentUser);
router.post("/logout", authenticate, logout);

module.exports = router;
