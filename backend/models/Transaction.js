const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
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
      maxlength: 120
    },
    amount: {
      type: Number,
      required: true,
      min: [Number.MIN_VALUE, "Amount must be greater than zero."],
      validate: {
        validator: Number.isFinite,
        message: "Amount must be a finite number."
      }
    },
    type: {
      type: String,
      required: true,
      enum: ["income", "expense"]
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },
    transactionDate: {
      type: Date,
      required: true
    }
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1, transactionDate: -1 });

module.exports = mongoose.model("Transaction", transactionSchema);
