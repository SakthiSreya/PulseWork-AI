import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import User from "../models/User.js";
import Session from "../models/Session.js";
import Membership from "../models/Membership.js";
import Task from "../models/Task.js";
import { protect, requireAdmin } from "../middleware/auth.js";
import { emitUser, syncUser } from "../socket.js";
import logger from "../utils/logger.js";

const router = Router();
router.use(protect, requireAdmin);

const out = (u) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role, createdAt: u.createdAt });
const roleSchema = z.object({ role: z.enum(["admin", "user"]) });

router.get("/", async (_req, res) => {
  const users = await User.find().sort({ createdAt: 1 });
  res.json(users.map(out));
});

router.put("/:id/role", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid user" });
    if (req.params.id === req.user.id) return res.status(400).json({ message: "You can't change your own role" });
    const r = roleSchema.safeParse(req.body);
    if (!r.success) return res.status(400).json({ message: "Invalid role" });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const oldRole = user.role;
    user.role = r.data.role;
    await user.save();
    await Session.deleteMany({ user: user._id });
    logger.info(`Role changed: ${user.email} from ${oldRole} to ${user.role} by ${req.user.name}`);
    emitUser(user._id, "role:changed");
    await syncUser(user._id);
    res.json(out(user));
  } catch (e) {
    logger.error(`Change role failed: ${e.stack}`);
    res.status(500).json({ message: "Could not change the role" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid user" });
    if (req.params.id === req.user.id) return res.status(400).json({ message: "You can't delete yourself" });
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    await Session.deleteMany({ user: user._id });
    await Membership.deleteMany({ user: user._id });
    await Task.updateMany({ assignee: user._id }, { assignee: null });
    logger.info(`User deleted: ${user.email} by ${req.user.name}`);
    emitUser(user._id, "account:removed");
    res.json({ message: "User deleted" });
  } catch (e) {
    logger.error(`Delete user failed: ${e.stack}`);
    res.status(500).json({ message: "Could not delete the user" });
  }
});

export default router;