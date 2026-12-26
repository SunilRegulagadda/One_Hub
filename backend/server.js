const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const cors = require("cors");
const cookieParser = require("cookie-parser");
const express = require("express");
const connectDB = require("./config/db");
const { validateAuthConfig } = require("./config/auth");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");
const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const healthRoutes = require("./routes/healthRoutes");
const learningRoutes = require("./routes/learningRoutes");
const noteRoutes = require("./routes/noteRoutes");
const shoppingRoutes = require("./routes/shoppingRoutes");
const taskRoutes = require("./routes/taskRoutes");

validateAuthConfig();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/learning", learningRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/shopping", shoppingRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/health", healthRoutes);
app.use(notFound);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`OneHub API listening on port ${port}.`);

  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

  connectDB(mongoUri).catch((error) => {
    console.error(`MongoDB connection failed: ${error.message}`);
  });
});
