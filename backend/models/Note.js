const mongoose = require("mongoose");

function normalizeTags(values) {
  if (!Array.isArray(values)) {
    return values;
  }
  return [...new Set(values
    .filter((value) => typeof value === "string")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean))];
}

const noteSchema = new mongoose.Schema(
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
      maxlength: 180
    },
    content: {
      type: String,
      default: "",
      maxlength: 100000
    },
    category: {
      type: String,
      trim: true,
      default: "",
      maxlength: 60
    },
    tags: {
      type: [String],
      set: normalizeTags,
      default: []
    },
    isPinned: {
      type: Boolean,
      default: false
    },
    isFavorite: {
      type: Boolean,
      default: false
    },
    isArchived: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

noteSchema.index({ userId: 1, updatedAt: -1 });
noteSchema.index({ userId: 1, isArchived: 1, isPinned: -1, updatedAt: -1 });

module.exports = mongoose.model("Note", noteSchema);
