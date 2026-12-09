import { Router } from "express";
import mongoose from "mongoose";
import Team from "../models/Team.js";
import Membership from "../models/Membership.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { protect, requireAdmin, isAdmin, roleIn, canManage } from "../middleware/auth.js";
import { syncUser, structureChanged, joinAdmins, dropTeamRoom } from "../socket.js";
import logger from "../utils/logger.js";

const router = Router();
router.use(protect);
const ok = (id) => mongoose.isValidObjectId(id);
const ROLES = ["manager", "member"];

const teamsOut = async (teams, u) => {
  const ms = await Membership.find({ team: { $in: teams.map((t) => t._id) } }).populate("user", "name email");
  return teams.map((t) => ({
    id: String(t._id),
    name: t.name,
    description: t.description,
    myRole: roleIn(u, t._id),
    members: ms
      .filter((m) => m.user && String(m.team) === String(t._id))
      .map((m) => ({ id: String(m.user._id), name: m.user.name, email: m.user.email, role: m.role })),
  }));
};
const oneTeam = async (id, u) => (await teamsOut([await Team.findById(id)], u))[0];

router.get("/", async (req, res) => {
  const filter = isAdmin(req.user) ? {} : { _id: { $in: Object.keys(req.user.teams) } };
  res.json(await teamsOut(await Team.find(filter).sort({ name: 1 }), req.user));
});

router.get("/directory", async (req, res) => {
  const manager = isAdmin(req.user) || Object.values(req.user.teams).includes("manager");
  if (!manager) return res.status(403).json({ message: "Only managers can do this" });
  const users = await User.find().select("name email").sort({ name: 1 });
  res.json(users.map((u) => ({ id: String(u._id), name: u.name, email: u.email })));
});

router.post("/", requireAdmin, async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const description = String(req.body.description || "").trim().slice(0, 300);
    if (name.length < 2 || name.length > 60) return res.status(400).json({ message: "Team name must be 2 to 60 characters" });
    const team = await Team.create({ name, description, createdBy: req.user.id });
    logger.info(`Team created: "${name}" by ${req.user.name}`);
    joinAdmins(team._id);
    const { managerId } = req.body;
    let managers = [];
    if (managerId && ok(managerId) && (await User.exists({ _id: managerId }))) {
      await Membership.create({ user: managerId, team: team._id, role: "manager" });
      logger.info(`Manager assigned to team "${name}": user ${managerId}`);
      await syncUser(managerId);
      managers = [managerId];
    }
    structureChanged(team._id, managers, {
      by: req.user.name,
      teamMessage: `${req.user.name} created the team "${name}"`,
      userMessage: `${req.user.name} made you manager of "${name}"`,
    });
    res.status(201).json(await oneTeam(team._id, req.user));
  } catch (e) {
    const duplicate = e.code === 11000;
    logger.warn(`Create team failed: ${duplicate ? "duplicate name" : e.message}`);
    res.status(duplicate ? 409 : 400).json({ message: duplicate ? "A team with that name already exists" : "Could not create the team" });
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    if (!ok(req.params.id)) return res.status(400).json({ message: "Invalid team" });
    if (await Project.exists({ team: req.params.id }))
      return res.status(400).json({ message: "Delete the team's projects first" });
    const members = await Membership.find({ team: req.params.id }).select("user");
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) return res.status(404).json({ message: "Team not found" });
    await Membership.deleteMany({ team: team._id });
    await Message.deleteMany({ team: team._id });
    logger.info(`Team deleted: "${team.name}" by ${req.user.name}`);
    const msg = `${req.user.name} deleted the team "${team.name}"`;
    structureChanged(team._id, members.map((m) => m.user), { by: req.user.name, teamMessage: msg, userMessage: msg });
    dropTeamRoom(team._id);
    res.json({ message: "Team deleted" });
  } catch (e) {
    logger.error(`Delete team failed: ${e.stack}`);
    res.status(500).json({ message: "Could not delete the team" });
  }
});

router.post("/:id/members", async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const role = req.body.role || "member";
    if (!ok(id) || !ok(userId) || !ROLES.includes(role)) return res.status(400).json({ message: "Invalid request" });
    const team = await Team.findById(id).select("name");
    if (!team) return res.status(404).json({ message: "Team not found" });
    if (!canManage(req.user, id)) {
      logger.warn(`Forbidden: ${req.user.name} tried to change members of team ${id}`);
      return res.status(403).json({ message: "Only the team's manager or an admin can do this" });
    }
    const target = await User.findById(userId).select("name");
    if (!target) return res.status(404).json({ message: "User not found" });
    const existing = await Membership.findOne({ user: userId, team: id });
    if ((role === "manager" || (existing && existing.role !== role)) && !isAdmin(req.user)) {
      logger.warn(`Forbidden: ${req.user.name} tried to appoint or change a manager in team ${id}`);
      return res.status(403).json({ message: "Only an admin can appoint or change managers" });
    }
    let info;
    if (existing) {
      existing.role = role;
      await existing.save();
      logger.info(`Member role changed to ${role}: ${target.name} in team "${team.name}" by ${req.user.name}`);
      info = {
        teamMessage: `${target.name} is now a ${role} of "${team.name}"`,
        userMessage: `${req.user.name} changed your role in "${team.name}" to ${role}`,
      };
    } else {
      await Membership.create({ user: userId, team: id, role });
      logger.info(`Member added as ${role}: ${target.name} to team "${team.name}" by ${req.user.name}`);
      info = {
        teamMessage: `${target.name} joined "${team.name}"`,
        userMessage: `${req.user.name} added you to "${team.name}" as ${role}`,
      };
    }
    await syncUser(userId);
    structureChanged(id, [userId], { by: req.user.name, ...info });
    res.json(await oneTeam(id, req.user));
  } catch (e) {
    logger.error(`Update team members failed: ${e.stack}`);
    res.status(500).json({ message: "Could not update the team" });
  }
});

router.delete("/:id/members/:userId", async (req, res) => {
  try {
    const { id, userId } = req.params;
    if (!ok(id) || !ok(userId)) return res.status(400).json({ message: "Invalid request" });
    if (!canManage(req.user, id)) {
      logger.warn(`Forbidden: ${req.user.name} tried to remove a member from team ${id}`);
      return res.status(403).json({ message: "Only the team's manager or an admin can do this" });
    }
    const m = await Membership.findOne({ user: userId, team: id });
    if (!m) return res.status(404).json({ message: "Not a member of this team" });
    if (m.role === "manager" && !isAdmin(req.user)) {
      logger.warn(`Forbidden: ${req.user.name} tried to remove a manager from team ${id}`);
      return res.status(403).json({ message: "Only an admin can remove a manager" });
    }
    const team = await Team.findById(id).select("name");
    const target = await User.findById(userId).select("name");
    await m.deleteOne();
    await Task.updateMany({ team: id, assignee: userId }, { assignee: null });
    logger.info(`Member removed: ${target?.name} from team "${team?.name}" by ${req.user.name}`);
    await syncUser(userId);
    structureChanged(id, [userId], {
      by: req.user.name,
      teamMessage: `${target?.name} was removed from "${team?.name}"`,
      userMessage: `${req.user.name} removed you from "${team?.name}"`,
    });
    res.json(await oneTeam(id, req.user));
  } catch (e) {
    logger.error(`Remove member failed: ${e.stack}`);
    res.status(500).json({ message: "Could not remove the member" });
  }
});

export default router;