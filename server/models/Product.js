import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required."],
      trim: true,
    },
    description: { type: String, trim: true, default: "" },
    price: {
      type: Number,
      required: [true, "Product price is required."],
      min: [0, "Price cannot be negative."],
    },
    image: { type: String, trim: true, default: "" },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Product category is required."],
    },
    collectionType: {
      type: String,
      enum: {
        values: ["Affordable", "Premium"],
        message: "Collection type must be Affordable or Premium.",
      },
      required: [true, "Collection type is required."],
    },
    stock: {
      type: Number,
      required: [true, "Stock is required."],
      min: [0, "Stock cannot be negative."],
      default: 0,
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
