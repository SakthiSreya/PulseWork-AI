import { Router } from "express";
import mongoose from "mongoose";
import Task, { taskOut } from "../models/Task.js";
import Project from "../models/Project.js";
import Membership from "../models/Membership.js";
import { protect, canManage, canView, isOwner, teamFilter } from "../middleware/auth.js";
import { emitTeam } from "../socket.js";
import logger from "../utils/logger.js";

const router = Router();
router.use(protect);

const load = (id) => Task.findById(id).populate("assignee", "name").populate("project", "name");
const pick = (b) => {
  const o = {};
  for (const k of ["title", "description", "priority", "dueDate", "status"]) if (b[k] !== undefined) o[k] = b[k];
  return o;
};

// the assignee must belong to the task's team (empty means unassigned)
const checkAssignee = async (assignee, team) => {
  if (!assignee) return null;
  if (!mongoose.isValidObjectId(assignee)) throw new Error("Invalid assignee");
  if (!(await Membership.exists({ user: assignee, team }))) throw new Error("Assignee is not in this team");
  return assignee;
};

router.get("/", async (req, res) => {
  const tasks = await Task.find(teamFilter(req.user))
    .sort({ createdAt: -1 })
    .populate("assignee", "name")
    .populate("project", "name");
  res.json(tasks.map(taskOut));
});

router.post("/", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.body.project)) return res.status(400).json({ message: "Choose a project" });
    const project = await Project.findById(req.body.project);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!canView(req.user, project.team)) {
      logger.warn(`Forbidden: ${req.user.name} tried to create a task in a team they are not in`);
      return res.status(403).json({ message: "You are not in this project's team" });
    }
    const assignee = await checkAssignee(req.body.assignee, project.team);
    const t = await Task.create({
      ...pick(req.body),
      project: project._id,
      team: project.team,
      assignee,
      createdBy: req.user.id, // from the token, never from the client
    });
    const out = taskOut(await load(t._id));
    logger.info(`Task created: "${out.title}" by ${req.user.name}`);
    emitTeam(project.team, "task:created", { task: out, by: req.user.name });
    res.status(201).json(out);
  } catch (e) {
    logger.error(`Create task failed: ${e.message}`);
    res.status(400).json({ message: e.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Task not found" });
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    const full = canManage(req.user, task.team) || isOwner(task.createdBy, req.user);
    const statusOnly = isOwner(task.assignee, req.user) && Object.keys(req.body).every((k) => k === "status");
    if (!full && !statusOnly) {
      logger.warn(`Forbidden: ${req.user.name} tried to edit task "${task.title}"`);
      return res.status(403).json({ message: "You can only edit your own tasks" });
    }
    const data = pick(req.body);
    if (full && req.body.assignee !== undefined) data.assignee = await checkAssignee(req.body.assignee, task.team);
    task.set(data);
    await task.save();
    const out = taskOut(await load(task._id));
    logger.info(`Task updated: "${out.title}" by ${req.user.name}`);
    emitTeam(task.team, "task:updated", { task: out, by: req.user.name });
    res.json(out);
  } catch (e) {
    logger.error(`Update task failed: ${e.message}`);
    res.status(400).json({ message: e.message });
  }
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Task not found" });
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  if (!canManage(req.user, task.team) && !isOwner(task.createdBy, req.user)) {
    logger.warn(`Forbidden: ${req.user.name} tried to delete task "${task.title}"`);
    return res.status(403).json({ message: "You can only delete your own tasks" });
  }
  await task.deleteOne();
  logger.info(`Task deleted: "${task.title}" by ${req.user.name}`);
  emitTeam(task.team, "task:deleted", { id: String(task._id), title: task.title, by: req.user.name });
  res.json({ message: "Task deleted" });
});

export default router;