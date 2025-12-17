import express from "express";
import Task from "../models/Task.js";
import User from "../models/User.js";
import { auth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/tasks?page=1&limit=10&status=pending&priority=high&search=text
 * - Admin: can see all tasks
 * - User: sees only assigned tasks
 */
router.get("/", auth, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page || "1", 10));
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || "9", 10)));
  const skip = (page - 1) * limit;

  const { status, priority, search } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.title = { $regex: String(search), $options: "i" };

  // user restriction
  if (req.user.role !== "admin") {
    filter.assignedTo = req.user.id;
  }

  const [items, total] = await Promise.all([
    Task.find(filter)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Task.countDocuments(filter)
  ]);

  res.json({
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit)
  });
});

// Create task
router.post("/", auth, async (req, res) => {
  try {
    const { title, description, dueDate, priority, assignedTo } = req.body || {};
    if (!title || !dueDate || !priority) {
      return res.status(400).json({ message: "title, dueDate, priority required" });
    }

    // assign rules: admin can assign to anyone, user can only assign to self
    let assignedUserId = assignedTo || req.user.id;
    if (req.user.role !== "admin") assignedUserId = req.user.id;

    const userExists = await User.findById(assignedUserId);
    if (!userExists) return res.status(400).json({ message: "Assigned user not found" });

    const task = await Task.create({
      title,
      description: description || "",
      dueDate: new Date(dueDate),
      priority,
      assignedTo: assignedUserId,
      createdBy: req.user.id
    });

    const populated = await Task.findById(task._id).populate("assignedTo", "name email");
    res.json(populated);
  } catch (e) {
    res.status(500).json({ message: "Create task failed", error: e.message });
  }
});

// Task details (only allowed)
router.get("/:id", auth, async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");

  if (!task) return res.status(404).json({ message: "Task not found" });

  if (req.user.role !== "admin" && task.assignedTo?._id.toString() !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  res.json(task);
});

// Edit task (admin OR assigned user)
router.put("/:id", auth, async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  const isOwner = task.assignedTo.toString() === req.user.id;
  if (req.user.role !== "admin" && !isOwner) return res.status(403).json({ message: "Forbidden" });

  const { title, description, dueDate, priority, assignedTo } = req.body || {};

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (dueDate !== undefined) task.dueDate = new Date(dueDate);
  if (priority !== undefined) task.priority = priority;

  // only admin can reassign
  if (assignedTo && req.user.role === "admin") {
    const userExists = await User.findById(assignedTo);
    if (!userExists) return res.status(400).json({ message: "Assigned user not found" });
    task.assignedTo = assignedTo;
  }

  await task.save();
  const populated = await Task.findById(task._id).populate("assignedTo", "name email");
  res.json(populated);
});

// Delete task (admin OR assigned user) + confirmation frontend will do
router.delete("/:id", auth, async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  const isOwner = task.assignedTo.toString() === req.user.id;
  if (req.user.role !== "admin" && !isOwner) return res.status(403).json({ message: "Forbidden" });

  await Task.deleteOne({ _id: task._id });
  res.json({ message: "Task deleted" });
});

// Update status
router.patch("/:id/status", auth, async (req, res) => {
  const { status } = req.body || {};
  if (!["pending", "completed"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  const isOwner = task.assignedTo.toString() === req.user.id;
  if (req.user.role !== "admin" && !isOwner) return res.status(403).json({ message: "Forbidden" });

  task.status = status;
  await task.save();
  res.json(task);
});

// Move between priority lists
router.patch("/:id/priority", auth, async (req, res) => {
  const { priority } = req.body || {};
  if (!["high", "medium", "low"].includes(priority)) {
    return res.status(400).json({ message: "Invalid priority" });
  }

  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  const isOwner = task.assignedTo.toString() === req.user.id;
  if (req.user.role !== "admin" && !isOwner) return res.status(403).json({ message: "Forbidden" });

  task.priority = priority;
  await task.save();
  res.json(task);
});

export default router;
