import { Router } from "express";
import Member from "../models/Member.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (_req, res) => res.json(await Member.find().sort({ createdAt: 1 })));

router.post("/", requireRole("manager"), async (req, res) => {
  try {
    const { name, email } = req.body;
    // members are a directory only; real permissions live on the User role
    res.status(201).json(await Member.create({ name, email, role: "Member" }));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete("/:id", requireRole("manager"), async (req, res) => {
  const m = await Member.findByIdAndDelete(req.params.id);
  if (!m) return res.status(404).json({ message: "Member not found" });
  res.json({ message: "Member deleted" });
});

export default router;