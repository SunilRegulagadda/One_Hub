const mongoose = require("mongoose");

const shoppingListSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },
    shoppingDate: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: ["Active", "Completed", "Archived"],
      default: "Active",
      required: true
    }
  },
  { timestamps: true }
);

shoppingListSchema.index({ userId: 1, status: 1, updatedAt: -1 });

module.exports = mongoose.model("ShoppingList", shoppingListSchema);
