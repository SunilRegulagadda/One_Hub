const mongoose = require("mongoose");

const shoppingItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    shoppingListId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ShoppingList",
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    quantity: {
      type: Number,
      required: true,
      min: [Number.MIN_VALUE, "Quantity must be greater than zero."],
      validate: {
        validator: Number.isFinite,
        message: "Quantity must be a finite number."
      }
    },
    unitPrice: {
      type: Number,
      default: 0,
      min: [0, "Unit price cannot be negative."],
      validate: {
        validator: Number.isFinite,
        message: "Unit price must be a finite number."
      }
    },
    purchased: {
      type: Boolean,
      default: false
    },
    category: {
      type: String,
      trim: true,
      maxlength: 60,
      default: ""
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    }
  },
  { timestamps: true }
);

shoppingItemSchema.index({ userId: 1, shoppingListId: 1, createdAt: -1 });
shoppingItemSchema.index({ userId: 1, purchased: 1 });

module.exports = mongoose.model("ShoppingItem", shoppingItemSchema);
