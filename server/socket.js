import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import Team from "./models/Team.js";
import Membership from "./models/Membership.js";
import Message, { msgOut } from "./models/Message.js";
import logger from "./utils/logger.js";

let io;
const online = new Map();

const sendPresence = () =>
  io.emit("presence", [...online].map(([id, v]) => ({ id, name: v.name })));

const roomIdsFor = async (userId) => {
  const u = await User.findById(userId).select("role");
  if (!u) return [];
  const rows = u.role === "admin" ? await Team.find().select("_id") : await Membership.find({ user: userId }).select("team");
  return rows.map((r) => String(r.team ?? r._id));
};

export const initSocket = (httpServer) => {
  io = new Server(httpServer, { cors: { origin: process.env.CLIENT_URL, credentials: true } });

  io.use(async (socket, next) => {
    try {
      const p = jwt.verify(socket.handshake.auth?.token, process.env.JWT_ACCESS_SECRET);
      const u = await User.findById(p.id).select("name role");
      if (!u) {
        logger.warn("Socket rejected: user not found");
        return next(new Error("Not authorized"));
      }
      socket.user = { id: String(u._id), name: u.name, role: u.role };
      next();
    } catch {
      logger.warn("Socket rejected: invalid or expired token");
      next(new Error("Not authorized"));
    }
  });

  io.on("connection", async (socket) => {
    const { id, name, role } = socket.user;
    logger.info(`Socket connected: ${name}`);

    let last = 0;
    socket.on("chat:send", async (data, ack) => {
      const reply = typeof ack === "function" ? ack : () => {};
      const text = typeof data?.text === "string" ? data.text.trim() : "";
      const teamId = String(data?.teamId || "");
      if (!text || text.length > 1000) return reply({ error: "Message must be 1 to 1000 characters" });
      if (Date.now() - last < 500) {
        logger.warn(`Chat rate limit: ${name} is sending too fast`);
        return reply({ error: "You are sending too fast" });
      }
      try {
        if (!(await roomIdsFor(id)).includes(teamId)) {
          logger.warn(`Forbidden: ${name} tried to chat in team ${teamId}`);
          return reply({ error: "You are not in this team" });
        }
        last = Date.now();
        const m = await Message.create({ team: teamId, user: id, name, text });
        logger.debug(`Chat message sent by ${name} in team ${teamId}`);
        io.to(`team:${teamId}`).emit("chat:message", msgOut(m));
        reply({ ok: true });
      } catch (e) {
        logger.error(`Chat send failed: ${e.stack}`);
        reply({ error: "Could not send the message" });
      }
    });

    socket.on("disconnect", () => {
      logger.info(`Socket disconnected: ${name}`);
      const e = online.get(id);
      if (e && --e.count <= 0) online.delete(id);
      sendPresence();
    });

    socket.join(`user:${id}`);
    if (role === "admin") socket.join("admins");
    for (const t of await roomIdsFor(id)) socket.join(`team:${t}`);
    const entry = online.get(id) || { name, count: 0 };
    entry.count++;
    online.set(id, entry);
    sendPresence();
  });
};

export const emitTeam = (teamId, event, payload) => io?.to(`team:${teamId}`).emit(event, payload);
export const emitUser = (id, event, payload) => io?.to(`user:${id}`).emit(event, payload);

export const syncUser = async (userId) => {
  if (!io) return;
  const ids = await roomIdsFor(userId);
  const sockets = await io.in(`user:${userId}`).fetchSockets();
  for (const s of sockets) {
    for (const r of s.rooms) if (r.startsWith("team:") && !ids.includes(r.slice(5))) s.leave(r);
    for (const t of ids) s.join(`team:${t}`);
  }
};
export const joinAdmins = (teamId) => io?.in("admins").socketsJoin(`team:${teamId}`);
export const dropTeamRoom = (teamId) => io?.in(`team:${teamId}`).socketsLeave(`team:${teamId}`);

// named users get userMessage, everyone else in the team gets teamMessage
export const structureChanged = (teamId, userIds = [], info = {}) => {
  if (!io) return;
  const { by, teamMessage, userMessage } = info;
  const userRooms = userIds.map((u) => `user:${u}`);
  const team = io.to(`team:${teamId}`);
  (userRooms.length ? team.except(userRooms) : team).emit("structure:changed", { message: teamMessage, by });
  userRooms.forEach((r) => io.to(r).emit("structure:changed", { message: userMessage, by }));
};