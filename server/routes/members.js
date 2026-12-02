import { Router } from "express";
import Member from "../models/Member.js";

const router = Router();

router.get("/", async (_req, res) => res.json(await Member.find().sort({ createdAt: 1 })));

router.post("/", async (req, res) => {
  try {
    res.status(201).json(await Member.create(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete("/:id", async (req, res) => {
  const m = await Member.findByIdAndDelete(req.params.id);
  if (!m) return res.status(404).json({ message: "Member not found" });
  res.json({ message: "Member deleted" });
});

export default router;