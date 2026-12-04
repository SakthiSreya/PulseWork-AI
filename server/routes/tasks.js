import { Router } from "express";
import Task from "../models/Task.js";
import { protect, isPriv, isOwner } from "../middleware/auth.js";

const router = Router();
router.use(protect);

const pick = (b) => {
  const o = {};
  for (const k of ["title", "description", "priority", "project", "owner", "dueDate", "status"])
    if (b[k] !== undefined) o[k] = b[k];
  return o;
};

router.get("/", async (_req, res) => res.json(await Task.find().sort({ createdAt: -1 })));

router.post("/", async (req, res) => {
  try {
    res.status(201).json(await Task.create({ ...pick(req.body), createdBy: req.user.id }));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    const data = pick(req.body);
    const full = isPriv(req.user) || isOwner(task.createdBy, req.user);
    const statusOnly = task.owner === req.user.name && Object.keys(data).every((k) => k === "status");
    if (!full && !statusOnly) return res.status(403).json({ message: "You can only edit your own tasks" });
    task.set(data);
    await task.save();
    res.json(task);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete("/:id", async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  if (!isPriv(req.user) && !isOwner(task.createdBy, req.user))
    return res.status(403).json({ message: "You can only delete your own tasks" });
  await task.deleteOne();
  res.json({ message: "Task deleted" });
});

export default router;