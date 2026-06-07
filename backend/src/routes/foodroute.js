const express = require("express");
const router = express.Router();
const FoodItem = require("../models/FoodItem");

// GET /api/food - fetch all food items
router.get("/food", async (req, res) => {
  try {
    const foodItems = await FoodItem.find({});
    res.json(foodItems);
  } catch (err) {
    console.error("Fetch food items error:", err.message);
    res.status(500).json({ error: "Server error while fetching food items" });
  }
});

module.exports = router;
