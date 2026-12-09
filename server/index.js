import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import "dotenv/config";
import mongoose from "mongoose";
import http from "http";
import User from "./models/User.js";
import { initSocket } from "./socket.js";
import logger from "./utils/logger.js";
import app from "./app.js";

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