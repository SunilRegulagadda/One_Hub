const mongoose = require("mongoose");

function getHealth(_req, res) {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  const database = states[mongoose.connection.readyState] || "unknown";

  res.status(200).json({
    status: "ok",
    service: "onehub-api",
    database,
    timestamp: new Date().toISOString()
  });
}

module.exports = { getHealth };
