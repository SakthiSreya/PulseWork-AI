import express from "express";
import multer from "multer";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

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

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
const router = express.Router();
const out = (d) => ({ id: d._id, name: d.name, url: d.url, size: d.size, type: d.type, createdAt: d.createdAt });

router.get("/", async (_req, res) => {
  const docs = await Doc.find().sort({ createdAt: -1 });
  res.json(docs.map(out));
});

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file" });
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
      uploadedBy: req.body.uploadedBy,
      uploadedByName: req.body.uploadedByName,
    });
    res.status(201).json(out(doc));
  } catch {
    res.status(500).json({ message: "Upload failed" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const doc = await Doc.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });
    await cloudinary.uploader.destroy(doc.publicId, { resource_type: doc.resourceType || "image" });
    await doc.deleteOne();
    res.json({ message: "Deleted" });
  } catch {
    res.status(500).json({ message: "Delete failed" });
  }
});

export default router;