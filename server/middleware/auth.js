import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Membership from "../models/Membership.js";

export const protect = async (req, res, next) => {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Not logged in" });
  try {
    const p = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    // role and team memberships come from the database on every request
    const u = await User.findById(p.id).select("name role");
    if (!u) return res.status(401).json({ message: "Account no longer exists" });
    const ms = await Membership.find({ user: u._id }).select("team role");
    const teams = {};
    for (const m of ms) teams[String(m.team)] = m.role;
    req.user = { id: String(u._id), role: u.role, name: u.name, teams };
    next();
  } catch {
    res.status(401).json({ message: "Token expired" });
  }
};

export const isAdmin = (u) => u.role === "admin";
export const requireAdmin = (req, res, next) =>
  isAdmin(req.user) ? next() : res.status(403).json({ message: "Only an admin can do this" });

// "manager" (admins count as managers everywhere), "member", or null
export const roleIn = (u, teamId) => (isAdmin(u) ? "manager" : u.teams[String(teamId)] || null);
export const canManage = (u, teamId) => roleIn(u, teamId) === "manager";
export const canView = (u, teamId) => roleIn(u, teamId) !== null;
export const isOwner = (ownerId, u) => !!ownerId && String(ownerId) === String(u.id);

// mongo filter limiting a collection that has a `team` field to what the user may see
// (old single-team records have no team, so they are left out)
export const teamFilter = (u) =>
  isAdmin(u) ? { team: { $exists: true } } : { team: { $in: Object.keys(u.teams) } };