const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema({
  type:    { type: String, default: "home" }, // home | work | other
  street:  { type: String, default: "" },
  city:    { type: String, default: "" },
  pincode: { type: String, default: "" },
  lat:     { type: Number, default: null },
  lng:     { type: Number, default: null },
});

const userSchema = new mongoose.Schema(
  {
    name:      { type: String, required: true, trim: true },
    mobile:    { type: String, required: true, unique: true, trim: true },
    password:  { type: String, required: true },
    email:     { type: String, default: "", trim: true },
    role:      { type: String, default: "customer", enum: ["customer", "admin", "restaurant"] },
    addresses: [addressSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
