import express from "express";
import multer from "multer";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { protect, isPriv, isOwner } from "../middleware/auth.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const Doc =
  mongoose.models.Document ||
  mongoose.model(
    "Document",
    new mongoose.Schema(
      { name: String, url: String, publicId: String, resourceType: String, size: Number, type: String, uploadedBy: String, uploadedByName: String },
      { timestamps: true }
    )
  );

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
  fileFilter: (_req, file, cb) =>
    ALLOWED.includes(file.mimetype) ? cb(null, true) : cb(new Error("File type not allowed")),
});

const router = express.Router();
router.use(protect);

const out = (d) => ({
  id: d._id,
  name: d.name,
  url: d.url,
  size: d.size,
  type: d.type,
  uploadedBy: d.uploadedBy,
  uploadedByName: d.uploadedByName,
  createdAt: d.createdAt,
});

router.get("/", async (_req, res) => {
  const docs = await Doc.find().sort({ createdAt: -1 });
  res.json(docs.map(out));
});

router.post(
  "/",
  (req, res, next) =>
    upload.single("file")(req, res, (err) =>
      err ? res.status(400).json({ message: err.message }) : next()
    ),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: "No file" });
      const result = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
  {
    folder: "pulseworks",
    resource_type: "auto",
    context: {
      uploadedBy: String(req.user.id),
      uploadedByName: req.user.name || "unknown",
    },
    tags: [`user-${req.user.id}`],
  },
  (err, r) => (err ? reject(err) : resolve(r))
)
          .end(req.file.buffer);
      });
      const doc = await Doc.create({
        name: req.file.originalname,
        url: result.secure_url,
        publicId: result.public_id,
        resourceType: result.resource_type,
        size: req.file.size,
        type: req.file.mimetype,
        uploadedBy: req.user.id,
        uploadedByName: req.user.name,
      });
      res.status(201).json(out(doc));
    } catch (e) {
      console.error("UPLOAD ERROR:", e);
      res.status(500).json({ message: "Upload failed" });
    }
  }
);

router.delete("/:id", async (req, res) => {
  try {
    const doc = await Doc.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });
    if (!isPriv(req.user) && !isOwner(doc.uploadedBy, req.user))
      return res.status(403).json({ message: "You can only delete your own documents" });
    await cloudinary.uploader.destroy(doc.publicId, { resource_type: doc.resourceType || "image" });
    await doc.deleteOne();
    res.json({ message: "Deleted" });
  } catch {
    res.status(500).json({ message: "Delete failed" });
  }
});

export default router;