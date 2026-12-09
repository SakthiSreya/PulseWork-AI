import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import User from "./models/User.js";
import taskRoutes from "./routes/tasks.js";
import authRoutes from "./routes/auth.js";
import teamRoutes from "./routes/teams.js";
import projectRoutes from "./routes/projects.js";
import documentRoutes from "./routes/documents.js";
import userRoutes from "./routes/users.js";
import messageRoutes from "./routes/messages.js";
import http from "http";
import { initSocket } from "./socket.js";
import morgan from "morgan";
import logger, { httpStream } from "./utils/logger.js";
import aiRoutes from "./routes/ai.js";

const app = express();
app.set("trust proxy", 1);
app.use(morgan(":method :url :status :response-time ms", { stream: httpStream }));
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/", (_req, res) => res.send("PulseWorks API running"));
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/ai", aiRoutes);

// TEMP: delete after testing error.log
app.use((err, req, res, _next) => {
  logger.error(`${req.method} ${req.originalUrl} - ${err.stack}`);
  res.status(err.status || 500).json({ message: "Something went wrong" });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    logger.info("MongoDB connected");
    await User.updateMany({ role: "manager" }, { role: "admin" });
    await User.updateMany({ role: "member" }, { role: "user" });
    const email = (process.env.ADMIN_EMAIL || process.env.MANAGER_EMAIL)?.trim().toLowerCase();
    if (email) {
      const r = await User.updateOne({ email }, { role: "admin" });
      if (r.matchedCount) logger.info(`Admin ensured: ${email}`);
      else logger.warn(`ADMIN_EMAIL ${email} has no account yet. Register it first, then restart.`);
    }
    const server = http.createServer(app);
    initSocket(server);
    server.listen(process.env.PORT, () => logger.info(`Server on http://localhost:${process.env.PORT}`));
  })
  .catch((err) => logger.error(`MongoDB error: ${err.message}`));

process.on("unhandledRejection", (reason) => logger.error(`Unhandled rejection: ${reason}`));
process.on("uncaughtException", (err) => {
  logger.error(`Uncaught exception: ${err.stack}`);
  process.exit(1);
});