import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import taskRoutes from "./routes/tasks.js";
import authRoutes from "./routes/auth.js";
import memberRoutes from "./routes/members.js";
import documentRoutes from "./routes/documents.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => res.send("PulseWorks API running"));
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/documents", documentRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT, () => console.log(`Server on http://localhost:${process.env.PORT}`));
  })
  .catch((err) => console.error("MongoDB error:", err.message));