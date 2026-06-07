const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authenticateToken = require("../middleware/authmiddleware");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET;

// ----------------------------------------------------
// GET /api/user/profile  — fetch logged-in user
// ----------------------------------------------------
router.get("/user/profile", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user });
  } catch (err) {
    console.error("Get profile error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// ----------------------------------------------------
// PUT /api/user/profile  — update name & email
// ----------------------------------------------------
router.put("/user/profile", authenticateToken, async (req, res) => {
  const { name, email } = req.body;
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ message: "Profile updated successfully", user });
  } catch (err) {
    console.error("Update profile error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// ----------------------------------------------------
// POST /api/user/address  — add a new address
// ----------------------------------------------------
router.post("/user/address", authenticateToken, async (req, res) => {
  const { type, street, city, pincode, lat, lng } = req.body;
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $push: { addresses: { type, street, city, pincode, lat, lng } } },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ message: "Address added successfully", addresses: user.addresses });
  } catch (err) {
    console.error("Add address error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// ----------------------------------------------------
// DELETE /api/user/address/:addressId  — remove address
// ----------------------------------------------------
router.delete("/user/address/:addressId", authenticateToken, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { addresses: { _id: req.params.addressId } } },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ message: "Address removed successfully", addresses: user.addresses });
  } catch (err) {
    console.error("Delete address error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// ----------------------------------------------------
// POST /api/user/role  — upgrade role (admin use)
// ----------------------------------------------------
router.post("/user/role", authenticateToken, async (req, res) => {
  const { role } = req.body;
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { role },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ error: "User not found" });

    const token = jwt.sign(
      { id: user._id, mobile: user.mobile, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({ message: "Role updated successfully", token, user });
  } catch (err) {
    console.error("Update role error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;