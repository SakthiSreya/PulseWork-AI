import { test, expect } from "vitest";
import request from "supertest";
import app from "../app.js";

test("home route returns API running message", async () => {
  const res = await request(app).get("/");
  expect(res.statusCode).toBe(200);
  expect(res.text).toBe("PulseWorks API running");
});

test("tasks route rejects a request with no login", async () => {
  const res = await request(app).get("/api/tasks");
  expect([401, 403]).toContain(res.statusCode);
});