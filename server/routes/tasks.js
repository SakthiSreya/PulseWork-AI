import { Router } from "express";
import Task from "../models/Task.js";

const router = Router();

router.get("/", async (_req, res) => res.json(await Task.find().sort({ createdAt: -1 })));

router.post("/", async (req, res) => {
  try {
    res.status(201).json(await Task.create(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete("/:id", async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json({ message: "Task deleted" });
});

export default router;
