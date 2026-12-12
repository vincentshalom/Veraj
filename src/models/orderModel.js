import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product must not be empty"],
    },
    quantity: {
      type: Number,
      min: 1,
      required: [true, "Product(s) must have a quantity"],
    },
    price: {
      type: Number,
      required: [true, "Please input a price"],
      min: 0,
    },
  },
  { timestamps: true },
);

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Every order must have a user"],
  },

  items: {
    type: [orderItemSchema],
    required: [true, "Please provide at least one product"],
    validate: {
      validator: function (items) {
        return items.length > 0;
      },
      message: "An order must contain at least one item",
    },
  },

  totalPrice: {
    type: Number,
    required: [true, "Product must have a total price"],
    min: 0,
  },

  status: {
    type: String,
    required: [true, "status must be provided"],
    enum: ["pending", "confirmed", "processing", "cancelled"],
    default: "pending",
  },

  paymentReference: {
    type: String,
    unique: true,
    sparse: true,
  },

  paymentProvider: {
    type: String,
    enum: ["paystack"],
    default: "paystack",
  },

  paidAt: {
    type: Date,
  },

  paymentStatus: {
    type: String,
    required: true,
    enum: ["pending", "paid", "failed"],
    default: "pending",
  },

  deliveryStatus: {
    type: String,
    enum: ["pending", "processing", "confirmed", "delivered", "cancelled"],
    default: "pending",
  },
  address: {
    state: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, "Provide your state for easy delivery"],
    },
    city: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, "Provide your city name for easy delivery"],
    },
    localGovernment: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, "Provide your local government for easy delivery"],
    },
    houseNumber: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, "Provide your house address for easy delivery"],
    },
  },
});

export const Order = mongoose.model("Order", orderSchema);
