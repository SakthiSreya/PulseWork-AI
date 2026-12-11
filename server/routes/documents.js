import express from "express";
import multer from "multer";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import Doc from "../models/Document.js";
import Project from "../models/Project.js";
import { protect, canManage, canView, isOwner, teamFilter } from "../middleware/auth.js";
import { emitTeam } from "../socket.js";
import logger from "../utils/logger.js";
import { ragReady, TEXT_TYPES, indexDocument, deleteDocumentVectors } from "../utils/rag.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => (ALLOWED.includes(file.mimetype) ? cb(null, true) : cb(new Error("File type not allowed"))),
});

const router = express.Router();
router.use(protect);

const out = (d) => ({
  id: String(d._id),
  name: d.name,
  url: d.url,
  size: d.size,
  type: d.type,
  project: String(d.project?._id ?? d.project),
  projectName: d.project?.name ?? "",
  team: String(d.team),
  uploadedBy: d.uploadedBy,
  uploadedByName: d.uploadedByName,
  createdAt: d.createdAt,
});

router.get("/", async (req, res) => {
  const docs = await Doc.find(teamFilter(req.user)).sort({ createdAt: -1 }).populate("project", "name");
  res.json(docs.map(out));
});

router.post(
  "/",
  (req, res, next) =>
    upload.single("file")(req, res, (err) => {
      if (err) {
        logger.warn(`Upload rejected for ${req.user.name}: ${err.message}`);
        return res.status(400).json({ message: err.message });
      }
      next();
    }),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: "No file" });
      const { projectId } = req.body;
      if (!mongoose.isValidObjectId(projectId)) return res.status(400).json({ message: "Choose a project" });
      const project = await Project.findById(projectId);
      if (!project) return res.status(404).json({ message: "Project not found" });
      if (!canView(req.user, project.team)) {
        logger.warn(`Forbidden: ${req.user.name} tried to upload to a team they are not in`);
        return res.status(403).json({ message: "You are not in this project's team" });
      }
      const result = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ folder: "pulseworks", resource_type: "auto" }, (err, r) => (err ? reject(err) : resolve(r)))
          .end(req.file.buffer);
      });
      const doc = await Doc.create({
        name: req.file.originalname,
        url: result.secure_url,
        publicId: result.public_id,
        resourceType: result.resource_type,
        size: req.file.size,
        type: req.file.mimetype,
        project: project._id,
        team: project.team,
        uploadedBy: req.user.id,
        uploadedByName: req.user.name,
      });
      logger.info(`Document uploaded: "${req.file.originalname}" (${req.file.size} bytes) by ${req.user.name}`);

      // store the file's chunks in Pinecone; if this fails, the upload still works
      // and the file gets indexed the first time someone asks about it
      if (ragReady && TEXT_TYPES.includes(doc.type)) {
        try {
          doc.chunks = await indexDocument(doc, req.file.buffer);
          doc.indexed = true;
          await doc.save();
        } catch (e) {
          logger.warn(`Pinecone indexing failed for "${doc.name}": ${e.message}`);
        }
      }
      const full = out(await Doc.findById(doc._id).populate("project", "name"));
      emitTeam(project.team, "document:created", { doc: full, by: req.user.name });
      res.status(201).json(full);
    } catch (e) {
      logger.error(`Upload failed: ${e.stack}`);
      res.status(500).json({ message: "Upload failed" });
    }
  }
);

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Not found" });
    const doc = await Doc.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });
    if (!canManage(req.user, doc.team) && !isOwner(doc.uploadedBy, req.user)) {
      logger.warn(`Forbidden: ${req.user.name} tried to delete document "${doc.name}"`);
      return res.status(403).json({ message: "You can only delete your own documents" });
    }
    await cloudinary.uploader.destroy(doc.publicId, { resource_type: doc.resourceType || "image" });
    try {
      await deleteDocumentVectors(doc);
    } catch (e) {
      logger.warn(`Could not remove Pinecone vectors for "${doc.name}": ${e.message}`);
    }
    await doc.deleteOne();
    logger.info(`Document deleted: "${doc.name}" by ${req.user.name}`);
    emitTeam(doc.team, "document:deleted", { id: String(doc._id), name: doc.name, by: req.user.name });
    res.json({ message: "Deleted" });
  } catch (e) {
    logger.error(`Delete document failed: ${e.stack}`);
    res.status(500).json({ message: "Delete failed" });
  }
});

export default router;