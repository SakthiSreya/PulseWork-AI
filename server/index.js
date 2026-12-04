
import "dotenv/config";

import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";

import User from "./models/User.js";

import taskRoutes from "./routes/tasks.js";
import authRoutes from "./routes/auth.js";
import memberRoutes from "./routes/members.js";
import documentRoutes from "./routes/documents.js";
import userRoutes from "./routes/users.js";
import aiRoutes from "./routes/ai.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true
  })
);

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

// API routes
app.use("/api/ai", aiRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/users", userRoutes);

app.get("/", (_req, res) => {
  res.send("PulseWorks API running");
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB connected");

    // Convert old admin accounts to managers
    await User.updateMany(
      { role: "admin" },
      { role: "manager" }
    );

    // Ensure owner's email has manager access
    const email = (
      process.env.MANAGER_EMAIL ||
      process.env.ADMIN_EMAIL ||
      ""
    ).trim().toLowerCase();

    if (email) {
      const result = await User.updateOne(
        { email },
        { role: "manager" }
      );

      if (result.matchedCount) {
        console.log(`Manager ensured: ${email}`);
      } else {
        console.log(
          `MANAGER_EMAIL ${email} has no account yet. Register it first.`
        );
      }
    }

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB error:", error.message);
  });
