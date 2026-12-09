import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";
import Session from "../models/Session.js";
import { protect } from "../middleware/auth.js";
import { validate, registerSchema, loginSchema, forgotSchema, resetSchema, changeSchema } from "../utils/validators.js";
import { signAccess, issueRefresh, sha256, publicUser, cookieOpts } from "../utils/tokens.js";
import logger from "../utils/logger.js";

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

const router = Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "Too many attempts. Try later." },
  handler: (req, res, _next, options) => {
    logger.warn(`Rate limit hit on ${req.originalUrl} from ${req.ip}`);
    res.status(options.statusCode).json(options.message);
  },
});
const clear = (res) => res.clearCookie("rt", cookieOpts);

const codeMatches = (given = "") => {
  const real = process.env.ADMIN_CODE || process.env.MANAGER_CODE || "";
  if (!real) return false;
  const a = Buffer.from(sha256(given));
  const b = Buffer.from(sha256(real));
  return crypto.timingSafeEqual(a, b);
};

const lockedMessage = (until) =>
  `Account locked after too many failed attempts. Try again in ${Math.ceil((until - Date.now()) / 60000)} minute(s).`;

router.post("/register", limiter, validate(registerSchema), async (req, res) => {
  const { name, email, password, role, managerCode } = req.body;
  if (role === "admin" && !codeMatches(managerCode)) {
    logger.warn(`Register failed (wrong admin code): ${email} from ${req.ip}`);
    return res.status(403).json({ message: "Wrong admin code" });
  }
  if (await User.findOne({ email })) {
    logger.warn(`Register failed (email exists): ${email}`);
    return res.status(409).json({ message: "Email already registered" });
  }
  const user = await User.create({ name, email, role, password: await bcrypt.hash(password, 12) });
  logger.info(`User registered: ${email} (${role})`);
  res.status(201).json({ user: publicUser(user) });
});

router.post("/login", limiter, validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");

  if (user?.lockUntil && user.lockUntil > Date.now()) {
    logger.warn(`Login blocked (account locked): ${email} from ${req.ip}`);
    return res.status(423).json({ message: lockedMessage(user.lockUntil) });
  }

  const valid = user && (await bcrypt.compare(password, user.password));
  if (!valid) {
    if (user) {
      const lockExpired = user.lockUntil && user.lockUntil <= Date.now();
      const attempts = (lockExpired ? 0 : user.failedAttempts || 0) + 1;
      if (attempts >= MAX_ATTEMPTS) {
        const until = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
        await User.updateOne({ _id: user._id }, { failedAttempts: 0, lockUntil: until });
        logger.warn(`Account LOCKED for ${LOCK_MINUTES} min after ${MAX_ATTEMPTS} failed attempts: ${email} from ${req.ip}`);
        return res.status(423).json({ message: lockedMessage(until) });
      }
      await User.updateOne({ _id: user._id }, { failedAttempts: attempts, lockUntil: null });
      logger.warn(`Login failed (${attempts}/${MAX_ATTEMPTS}): ${email} from ${req.ip}`);
    } else {
      logger.warn(`Login failed (unknown email): ${email} from ${req.ip}`);
    }
    return res.status(401).json({ message: "Invalid email or password" });
  }

  if (user.failedAttempts || user.lockUntil) {
    await User.updateOne({ _id: user._id }, { failedAttempts: 0, lockUntil: null });
  }
  await issueRefresh(user, req, res);
  logger.info(`Login success: ${email} from ${req.ip}`);
  res.json({ token: signAccess(user), user: publicUser(user) });
});

router.post("/refresh", async (req, res) => {
  const token = req.cookies.rt;
  if (!token) return res.status(401).json({ message: "No session" });
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    clear(res);
    return res.status(401).json({ message: "Session expired" });
  }
  const session = await Session.findOneAndDelete({ tokenHash: sha256(token) });
  if (!session) {
    logger.warn(`Refresh token reuse detected for user ${payload.id}. All sessions revoked.`);
    await Session.deleteMany({ user: payload.id });
    clear(res);
    return res.status(401).json({ message: "Session invalid. Login again." });
  }
  const user = await User.findById(payload.id);
  if (!user) return res.status(401).json({ message: "User not found" });
  await issueRefresh(user, req, res);
  res.json({ token: signAccess(user), user: publicUser(user) });
});

router.post("/logout", async (req, res) => {
  if (req.cookies.rt) await Session.deleteOne({ tokenHash: sha256(req.cookies.rt) });
  clear(res);
  logger.info(`Logout from ${req.ip}`);
  res.json({ message: "Logged out" });
});

router.post("/logout-all", protect, async (req, res) => {
  await Session.deleteMany({ user: req.user.id });
  clear(res);
  logger.info(`Logout from all devices: ${req.user.name}`);
  res.json({ message: "Logged out everywhere" });
});

router.get("/sessions", protect, async (req, res) => {
  const current = req.cookies.rt ? sha256(req.cookies.rt) : "";
  const list = await Session.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(list.map((s) => ({ id: s._id, userAgent: s.userAgent, ip: s.ip, createdAt: s.createdAt, current: s.tokenHash === current })));
});

router.delete("/sessions/:id", protect, async (req, res) => {
  await Session.deleteOne({ _id: req.params.id, user: req.user.id });
  logger.info(`Session revoked by ${req.user.name}`);
  res.json({ message: "Session revoked" });
});

router.post("/forgot-password", limiter, validate(forgotSchema), async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user) {
    const raw = crypto.randomBytes(32).toString("hex");
    user.resetTokenHash = sha256(raw);
    user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    logger.info(`Password reset requested: ${req.body.email}`);
    console.log(`RESET LINK: ${process.env.CLIENT_URL}/reset-password?token=${raw}`);
  }
  res.json({ message: "If that email exists, a reset link was sent." });
});

router.post("/reset-password", limiter, validate(resetSchema), async (req, res) => {
  const user = await User.findOne({
    resetTokenHash: sha256(req.body.token),
    resetTokenExpires: { $gt: new Date() },
  });
  if (!user) {
    logger.warn(`Password reset failed (invalid or expired token) from ${req.ip}`);
    return res.status(400).json({ message: "Reset link is invalid or expired" });
  }
  user.password = await bcrypt.hash(req.body.password, 12);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  user.failedAttempts = 0;
  user.lockUntil = null;
  await user.save();
  await Session.deleteMany({ user: user._id });
  logger.info(`Password reset done (lock cleared): ${user.email}`);
  res.json({ message: "Password reset. Login with your new password." });
});

router.put("/change-password", protect, validate(changeSchema), async (req, res) => {
  const user = await User.findById(req.user.id).select("+password");
  if (!user || !(await bcrypt.compare(req.body.currentPassword, user.password))) {
    logger.warn(`Change password failed (wrong current password): ${req.user.name}`);
    return res.status(401).json({ message: "Current password is wrong" });
  }
  user.password = await bcrypt.hash(req.body.newPassword, 12);
  await user.save();
  const keep = req.cookies.rt ? sha256(req.cookies.rt) : "";
  await Session.deleteMany({ user: user._id, tokenHash: { $ne: keep } });
  logger.info(`Password changed: ${user.email}`);
  res.json({ message: "Password updated" });
});

router.get("/me", protect, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: "User not found" });
  res.json({ user: publicUser(user) });
});

export default router;