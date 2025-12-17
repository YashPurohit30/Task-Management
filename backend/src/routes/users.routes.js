import express from "express";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import { auth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// list users (admin)
router.get("/", auth, requireAdmin, async (req, res) => {
  const users = await User.find().select("_id name email role createdAt").sort({ createdAt: -1 });
  res.json(users);
});

// admin add user
router.post("/", auth, requireAdmin, async (req, res) => {
  try {
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ message: "name,email,password required" });

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "Email already exists" });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: role === "admin" ? "admin" : "user"
    });

    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (e) {
    res.status(500).json({ message: "Create user failed", error: e.message });
  }
});

// admin remove user (not self)
router.delete("/:id", auth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (id === req.user.id) return res.status(400).json({ message: "You cannot delete yourself" });

  const deleted = await User.findByIdAndDelete(id);
  if (!deleted) return res.status(404).json({ message: "User not found" });
  res.json({ message: "User deleted" });
});

export default router;
