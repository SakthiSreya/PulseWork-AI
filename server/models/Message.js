import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    text: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);

export const msgOut = (m) => ({
  id: String(m._id),
  team: String(m.team),
  user: String(m.user),
  name: m.name,
  text: m.text,
  createdAt: m.createdAt,
});

export default mongoose.model("Message", messageSchema);