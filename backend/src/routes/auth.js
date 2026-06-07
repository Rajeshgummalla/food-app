const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET;

// ----------------------------------------------------
// POST /api/auth/register
// Body: { name, mobile, password }
// ----------------------------------------------------
router.post("/register", async (req, res) => {
  const { name, mobile, password } = req.body;

  if (!name || !mobile || !password)
    return res.status(400).json({ error: "Name, mobile and password are required" });

  if (password.length < 6)
    return res.status(400).json({ error: "Password must be at least 6 characters" });

  try {
    const existing = await User.findOne({ mobile });
    if (existing)
      return res.status(409).json({ error: "Mobile number already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, mobile, password: hashed });

    const token = jwt.sign(
      { id: user._id, mobile: user.mobile, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Registration successful",
      token,
      user: { id: user._id, name: user.name, mobile: user.mobile, role: user.role },
    });
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// ----------------------------------------------------
// POST /api/auth/login
// Body: { mobile, password }
// ----------------------------------------------------
router.post("/login", async (req, res) => {
  const { mobile, password } = req.body;

  if (!mobile || !password)
    return res.status(400).json({ error: "Mobile and password are required" });

  try {
    const user = await User.findOne({ mobile });
    if (!user)
      return res.status(401).json({ error: "Invalid mobile number or password" });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ error: "Invalid mobile number or password" });

    const token = jwt.sign(
      { id: user._id, mobile: user.mobile, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, mobile: user.mobile, role: user.role },
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;