const jwt = require("jsonwebtoken");

const AUTH_COOKIE_NAME = "onehub_auth";
const DEFAULT_JWT_EXPIRES_IN = "1d";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || !secret.trim()) {
    throw new Error("JWT_SECRET is required in backend/.env.");
  }

  return secret;
}

function getJwtExpiresInSeconds() {
  const configuredLifetime = process.env.JWT_EXPIRES_IN || DEFAULT_JWT_EXPIRES_IN;
  const match = /^(\d+)\s*(s|m|h|d|w)$/i.exec(configuredLifetime.trim());

  if (!match) {
    throw new Error("JWT_EXPIRES_IN must be a positive duration such as 15m, 1h, or 1d.");
  }

  const amount = Number(match[1]);
  const unitSeconds = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 24 * 60 * 60,
    w: 7 * 24 * 60 * 60
  };
  const seconds = amount * unitSeconds[match[2].toLowerCase()];

  if (!Number.isSafeInteger(seconds) || seconds <= 0) {
    throw new Error("JWT_EXPIRES_IN must be a positive duration within the supported range.");
  }

  return seconds;
}

function validateAuthConfig() {
  getJwtSecret();
  getJwtExpiresInSeconds();
}

function signAuthToken(user) {
  return jwt.sign(
    { tokenVersion: user.tokenVersion },
    getJwtSecret(),
    {
      subject: user._id.toString(),
      expiresIn: getJwtExpiresInSeconds()
    }
  );
}

function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
}

function getAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: getJwtExpiresInSeconds() * 1000
  };
}

function getClearAuthCookieOptions() {
  const { maxAge: _maxAge, ...options } = getAuthCookieOptions();
  return options;
}

module.exports = {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  getClearAuthCookieOptions,
  signAuthToken,
  validateAuthConfig,
  verifyAuthToken
};
