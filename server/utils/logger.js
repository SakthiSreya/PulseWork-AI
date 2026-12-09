import winston from "winston";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logDir = path.join(__dirname, "..", "logs");
fs.mkdirSync(logDir, { recursive: true });

const { combine, timestamp, printf, colorize, errors, json } = winston.format;
const stamp = timestamp({ format: "YYYY-MM-DD HH:mm:ss" });

const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "http" : "debug",
  format: combine(stamp, errors({ stack: true }), json()),
  transports: [
    // everything goes to combined.log, errors also go to error.log
    new winston.transports.File({ filename: path.join(logDir, "combined.log") }),
    new winston.transports.File({ filename: path.join(logDir, "error.log"), level: "error" }),
    // readable colored output in the terminal
    new winston.transports.Console({
      format: combine(
        colorize(),
        stamp,
        printf(({ level, message, timestamp }) => `${timestamp} ${level}: ${message}`)
      ),
    }),
  ],
});

// lets Morgan write its request lines through Winston
export const httpStream = { write: (msg) => logger.http(msg.trim()) };

export default logger;