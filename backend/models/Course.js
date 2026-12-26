const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ""
    },
    category: {
      type: String,
      trim: true,
      maxlength: 60,
      default: ""
    },
    instructor: {
      type: String,
      trim: true,
      maxlength: 120,
      default: ""
    },
    platform: {
      type: String,
      trim: true,
      maxlength: 120,
      default: ""
    },
    status: {
      type: String,
      required: true,
      enum: ["NotStarted", "InProgress", "Completed"],
      default: "NotStarted"
    },
    startDate: {
      type: Date,
      default: null
    },
    targetDate: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

courseSchema.index({ userId: 1, updatedAt: -1 });
courseSchema.index({ userId: 1, category: 1, status: 1 });

module.exports = mongoose.model("Course", courseSchema);
