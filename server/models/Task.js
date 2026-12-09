import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    status: { type: String, enum: ["Pending", "In progress", "Completed"], default: "Pending" },
    dueDate: { type: String, default: "" },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true, index: true },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// expects project and assignee populated with their names
export const taskOut = (t) => ({
  id: String(t._id),
  title: t.title,
  description: t.description,
  priority: t.priority,
  status: t.status,
  dueDate: t.dueDate,
  project: String(t.project?._id ?? t.project),
  projectName: t.project?.name ?? "",
  team: String(t.team),
  assignee: t.assignee ? String(t.assignee._id ?? t.assignee) : null,
  owner: t.assignee?.name ?? "Unassigned",
  createdBy: t.createdBy ? String(t.createdBy) : null,
  createdAt: t.createdAt,
  updatedAt: t.updatedAt,
});

export default mongoose.model("Task", taskSchema);