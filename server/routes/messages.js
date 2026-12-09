import { Router } from "express";
import mongoose from "mongoose";
import Message, { msgOut } from "../models/Message.js";
import { protect, canView } from "../middleware/auth.js";
import logger from "../utils/logger.js";

const router = Router();
router.use(protect);

// last 50 messages of one team, oldest first
router.get("/", async (req, res) => {
  const team = req.query.team;
  if (!mongoose.isValidObjectId(team)) return res.status(400).json({ message: "Choose a team" });
  if (!canView(req.user, team)) {
    logger.warn(`Forbidden: ${req.user.name} tried to read messages of team ${team}`);
    return res.status(403).json({ message: "You are not in this team" });
  }
  const list = await Message.find({ team }).sort({ createdAt: -1 }).limit(50);
  res.json(list.reverse().map(msgOut));
});

export default router;