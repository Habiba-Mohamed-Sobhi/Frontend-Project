const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Product name is required"], trim: true },
    slug: { type: String, trim: true },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: ["skincare", "makeup", "haircare", "bodycare"],
        message: "Category must be skincare, makeup, haircare or bodycare"
      },
      lowercase: true,
      trim: true
    },
    categoryName: { type: String, trim: true },
    brand: { type: String, default: "Glow Beauty", trim: true },
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price cannot be negative"] },
    oldPrice: { type: Number, default: null, min: 0 },
    description: { type: String, required: [true, "Description is required"], trim: true },
    image: { type: String, required: [true, "Image is required"], trim: true },
    gallery: { type: [String], default: [] },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    // NOTE: "isNew" is a reserved name in Mongoose, so this field is called isNewArrival
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);