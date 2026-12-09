import { Router } from "express";
import mongoose from "mongoose";
import Project from "../models/Project.js";
import Team from "../models/Team.js";
import Task from "../models/Task.js";
import Doc from "../models/Document.js";
import { protect, canManage, teamFilter } from "../middleware/auth.js";
import { structureChanged } from "../socket.js";
import logger from "../utils/logger.js";

const router = Router();
router.use(protect);

const out = (p) => ({
  id: String(p._id),
  name: p.name,
  description: p.description,
  team: String(p.team?._id ?? p.team),
  teamName: p.team?.name ?? "",
});

router.get("/", async (req, res) => {
  const list = await Project.find(teamFilter(req.user)).populate("team", "name").sort({ name: 1 });
  res.json(list.map(out));
});

router.post("/", async (req, res) => {
  try {
    const { teamId } = req.body;
    const name = String(req.body.name || "").trim();
    const description = String(req.body.description || "").trim().slice(0, 300);
    if (!mongoose.isValidObjectId(teamId)) return res.status(400).json({ message: "Choose a team" });
    if (name.length < 2 || name.length > 80) return res.status(400).json({ message: "Project name must be 2 to 80 characters" });
    if (!(await Team.exists({ _id: teamId }))) return res.status(404).json({ message: "Team not found" });
    if (!canManage(req.user, teamId)) {
      logger.warn(`Forbidden: ${req.user.name} tried to create project "${name}"`);
      return res.status(403).json({ message: "Only the team's manager or an admin can create projects" });
    }
    const p = await Project.create({ name, description, team: teamId, createdBy: req.user.id });
    logger.info(`Project created: "${name}" by ${req.user.name}`);
    structureChanged(teamId, [], { by: req.user.name, teamMessage: `${req.user.name} created the project "${name}"` });
    res.status(201).json(out(await Project.findById(p._id).populate("team", "name")));
  } catch (e) {
    logger.error(`Create project failed: ${e.stack}`);
    res.status(400).json({ message: "Could not create the project" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid project" });
    const p = await Project.findById(req.params.id);
    if (!p) return res.status(404).json({ message: "Project not found" });
    if (!canManage(req.user, p.team)) {
      logger.warn(`Forbidden: ${req.user.name} tried to delete project "${p.name}"`);
      return res.status(403).json({ message: "Only the team's manager or an admin can delete projects" });
    }
    if ((await Task.exists({ project: p._id })) || (await Doc.exists({ project: p._id })))
      return res.status(400).json({ message: "Delete the project's tasks and documents first" });
    await p.deleteOne();
    logger.info(`Project deleted: "${p.name}" by ${req.user.name}`);
    structureChanged(p.team, [], { by: req.user.name, teamMessage: `${req.user.name} deleted the project "${p.name}"` });
    res.json({ message: "Project deleted" });
  } catch (e) {
    logger.error(`Delete project failed: ${e.stack}`);
    res.status(500).json({ message: "Could not delete the project" });
  }
});

export default router;