import mongoose from "mongoose";

// one row = one person in one team, with a role in that team
const membershipSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true, index: true },
    role: { type: String, enum: ["manager", "member"], default: "member" },
  },
  { timestamps: true }
);
membershipSchema.index({ user: 1, team: 1 }, { unique: true });

export default mongoose.model("Membership", membershipSchema);