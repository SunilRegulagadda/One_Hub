const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },
    monthlyLimit: {
      type: Number,
      required: true,
      min: [Number.MIN_VALUE, "Monthly limit must be greater than zero."],
      validate: {
        validator: Number.isFinite,
        message: "Monthly limit must be a finite number."
      }
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
      validate: Number.isInteger
    },
    year: {
      type: Number,
      required: true,
      min: 1900,
      max: 9999,
      validate: Number.isInteger
    }
  },
  { timestamps: true }
);

budgetSchema.index(
  { userId: 1, category: 1, month: 1, year: 1 },
  { unique: true }
);

module.exports = mongoose.model("Budget", budgetSchema);
