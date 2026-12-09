import jwt from "jsonwebtoken";
import crypto from "crypto";
import Session from "../models/Session.js";

const DAYS = 7;
const isProd = process.env.NODE_ENV === "production";
export const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

export const cookieOpts = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  path: "/api/auth",
};

export const signAccess = (u) =>
  jwt.sign({ id: String(u._id), role: u.role, name: u.name }, process.env.JWT_ACCESS_SECRET, { expiresIn: "15m" });

export const issueRefresh = async (user, req, res) => {
  const token = jwt.sign({ id: String(user._id) }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: `${DAYS}d`,
    jwtid: crypto.randomUUID(),
  });
  await Session.create({
    user: user._id,
    tokenHash: sha256(token),
    userAgent: req.headers["user-agent"],
    ip: req.ip,
    expiresAt: new Date(Date.now() + DAYS * 864e5),
  });
  res.cookie("rt", token, { ...cookieOpts, maxAge: DAYS * 864e5 });
};

export const publicUser = (u) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role });