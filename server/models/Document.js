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
    indexed: { type: Boolean, default: false }, // stored in Pinecone?
    chunks: { type: Number, default: 0 }, // how many chunks are in Pinecone
  },
  { timestamps: true }
);

export default mongoose.models.Document || mongoose.model("Document", documentSchema);