const mongoose = require("mongoose");

const foodItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true },
    cuisine: { type: String, required: true, trim: true },
    rating: { type: Number, default: 0 },
    image: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.FoodItem || mongoose.model("FoodItem", foodItemSchema);
