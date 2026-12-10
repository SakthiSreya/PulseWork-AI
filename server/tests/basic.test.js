import { describe, test, expect } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("Server basics", () => {
  test("home route returns API running message", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
    expect(res.text).toBe("PulseWorks API running");
  });

  test("unknown route returns 404", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.statusCode).toBe(404);
  });

  test("security headers are set (helmet)", async () => {
    const res = await request(app).get("/");
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });
});

describe("Protected routes reject users who are not logged in", () => {
  test.each([
    "/api/tasks",
    "/api/teams",
    "/api/projects",
    "/api/documents",
    "/api/users",
    "/api/messages",
  ])("GET %s returns 401 or 403 without login", async (path) => {
    const res = await request(app).get(path);
    expect([401, 403]).toContain(res.statusCode);
  });

  test("a fake token is rejected", async () => {
    const res = await request(app)
      .get("/api/tasks")
      .set("Authorization", "Bearer fake.token.value");
    expect([401, 403]).toContain(res.statusCode);
  });
});