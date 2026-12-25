const bcrypt = require("bcryptjs");
const User = require("../models/User");
const {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  getClearAuthCookieOptions,
  signAuthToken
} = require("../config/auth");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_BCRYPT_PASSWORD_BYTES = 72;

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function isValidPassword(password) {
  return password.length >= MIN_PASSWORD_LENGTH &&
    Buffer.byteLength(password, "utf8") <= MAX_BCRYPT_PASSWORD_BYTES;
}

function safeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

function setAuthCookie(res, user) {
  const token = signAuthToken(user);
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
}

async function register(req, res) {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const { name, email, password } = body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return res.status(400).json({ message: "Name, email, and password are required." });
  }

  const normalizedEmail = normalizeEmail(email);
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  if (!isValidPassword(password)) {
    return res.status(400).json({
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters and no more than ${MAX_BCRYPT_PASSWORD_BYTES} UTF-8 bytes.`
    });
  }

  if (name.trim().length > 100 || normalizedEmail.length > 254) {
    return res.status(400).json({ message: "Name or email exceeds the allowed length." });
  }

  const existingUser = await User.exists({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({ message: "An account with that email already exists." });
  }

  const user = new User({
    name: name.trim(),
    email: normalizedEmail,
    password
  });

  try {
    await user.save();
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ message: "An account with that email already exists." });
    }
    throw error;
  }

  setAuthCookie(res, user);
  return res.status(201).json({ user: safeUser(user) });
}

async function login(req, res) {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const { email, password } = body;

  if (typeof email !== "string" || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const normalizedEmail = normalizeEmail(email);
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  const user = await User.findOne({ email: normalizedEmail })
    .select("+password +tokenVersion");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  setAuthCookie(res, user);
  return res.status(200).json({ user: safeUser(user) });
}

function getCurrentUser(req, res) {
  return res.status(200).json({ user: safeUser(req.user) });
}

async function logout(req, res) {
  req.user.tokenVersion += 1;
  await req.user.save();
  res.clearCookie(AUTH_COOKIE_NAME, getClearAuthCookieOptions());

  return res.status(200).json({ message: "Logged out successfully." });
}

module.exports = {
  getCurrentUser,
  login,
  logout,
  register
};
