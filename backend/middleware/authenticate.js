const User = require("../models/User");
const {
  AUTH_COOKIE_NAME,
  verifyAuthToken
} = require("../config/auth");

function unauthorized(res) {
  return res.status(401).json({ message: "Authentication required." });
}

async function authenticate(req, res, next) {
  const token = req.cookies && req.cookies[AUTH_COOKIE_NAME];

  if (!token) {
    return unauthorized(res);
  }

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch (_error) {
    return unauthorized(res);
  }

  if (
    typeof payload === "string" ||
    typeof payload.sub !== "string" ||
    !Number.isInteger(payload.tokenVersion)
  ) {
    return unauthorized(res);
  }

  const user = await User.findById(payload.sub).select("+tokenVersion");

  if (!user || user.tokenVersion !== payload.tokenVersion) {
    return unauthorized(res);
  }

  req.user = user;
  return next();
}

module.exports = authenticate;
