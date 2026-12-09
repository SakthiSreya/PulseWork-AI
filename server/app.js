import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import taskRoutes from "./routes/tasks.js";
import authRoutes from "./routes/auth.js";
import teamRoutes from "./routes/teams.js";
import projectRoutes from "./routes/projects.js";
import documentRoutes from "./routes/documents.js";
import userRoutes from "./routes/users.js";
import messageRoutes from "./routes/messages.js";
import aiRoutes from "./routes/ai.js";
import logger, { httpStream } from "./utils/logger.js";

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

app.use((err, req, res, _next) => {
  logger.error(`${req.method} ${req.originalUrl} - ${err.stack}`);
  res.status(err.status || 500).json({ message: "Something went wrong" });
});

export default app;