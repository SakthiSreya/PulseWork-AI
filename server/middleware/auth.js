import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Not logged in" });
  try {
    const p = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    // role comes from the database, so promotions, demotions and deletions apply instantly
    const u = await User.findById(p.id).select("name role");
    if (!u) return res.status(401).json({ message: "Account no longer exists" });
    req.user = { id: String(u._id), role: u.role, name: u.name };
    next();
  } catch {
    res.status(401).json({ message: "Token expired" });
  }
};

export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: "No permission" });

export const isPriv = (u) => u.role === "manager";
export const isOwner = (ownerId, u) => !!ownerId && String(ownerId) === String(u.id);