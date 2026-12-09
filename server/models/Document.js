import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    name: String,
    url: String,
    publicId: String,
    resourceType: String,
    size: Number,
    type: String,
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", index: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", index: true },
    uploadedBy: String,
    uploadedByName: String,
  },
  { timestamps: true }
);

export default mongoose.models.Document || mongoose.model("Document", documentSchema);