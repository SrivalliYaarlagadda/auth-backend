const express = require("express");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

/* ================= GET MY PROFILE ================= */
router.get("/me", authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  res.json(user);
});

/* ================= GET ALL USERS (ADMIN) ================= */
router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    const users = await User.find().select("-password");
    res.json(users);
  }
);

/* ================= GET USER BY ID (ADMIN) ================= */
router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  }
);

/* ================= UPDATE USER ROLE (ADMIN) ================= */
router.put(
  "/:id/role",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    const { role } = req.body;

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select("-password");

    res.json({
      message: "Role updated successfully",
      user
    });
  }
);

/* ================= DELETE USER (ADMIN) ================= */
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  }
);

module.exports = router;
