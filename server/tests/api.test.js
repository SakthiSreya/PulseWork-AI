import "dotenv/config";
import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import { describe, test, expect, beforeAll, afterAll, vi } from "vitest";
import request from "supertest";
import mongoose from "mongoose";

vi.setConfig({ testTimeout: 30000, hookTimeout: 60000 });

// Turn off rate limiting so many register/login calls don't get blocked
vi.mock("express-rate-limit", async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, default: () => (_req, _res, next) => next() };
});

// Fake the realtime socket calls (no socket server runs in tests)
vi.mock("../socket.js", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    initSocket: vi.fn(),
    emitTeam: vi.fn(),
    syncUser: vi.fn(),
    structureChanged: vi.fn(),
    joinAdmins: vi.fn(),
    dropTeamRoom: vi.fn(),
  };
});

import app from "../app.js";
import User from "../models/User.js";
import Task from "../models/Task.js";

const PASS = "Test@1234";
const register = (name, email, extra = {}) =>
  request(app).post("/api/auth/register").send({ name, email, password: PASS, ...extra });
const login = (email, password = PASS) =>
  request(app).post("/api/auth/login").send({ email, password });
const tokenFor = async (email) => (await login(email)).body.token;
const auth = (token) => ({ Authorization: `Bearer ${token}` });
const idOf = async (email) => String((await User.findOne({ email }))._id);

const safe = () =>
  mongoose.connection.readyState === 1 && mongoose.connection.name.toLowerCase().includes("test");
const wipe = async () => {
  if (!safe()) return;
  for (const m of Object.values(mongoose.models)) await m.deleteMany({});
};

beforeAll(async () => {
  const uri = process.env.MONGO_URI_TEST;
  if (!uri) throw new Error("MONGO_URI_TEST is missing in server/.env");
  if (uri === process.env.MONGO_URI) throw new Error("MONGO_URI_TEST must not be your real database");
  await mongoose.connect(uri);
  if (!safe()) {
    const name = mongoose.connection.name;
    await mongoose.disconnect();
    throw new Error(`Database name "${name}" must contain the word "test"`);
  }
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  await wipe();
});

afterAll(async () => {
  await wipe();
  await mongoose.disconnect();
});

// ---------------------------------------------------------------- AUTH
describe("Auth: register", () => {
  test("registers a new user without exposing the password", async () => {
    const res = await register("Alice", "alice@test.com");
    expect(res.statusCode).toBe(201);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
  });

  test("rejects a duplicate email", async () => {
    const res = await register("Alice 2", "alice@test.com");
    expect(res.statusCode).toBe(409);
  });

  test("rejects a weak password", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Bob", email: "bob@test.com", password: "abc" });
    expect(res.statusCode).toBe(400);
  });

  test("rejects an invalid email", async () => {
    const res = await register("Bob", "not-an-email");
    expect(res.statusCode).toBe(400);
  });

  test("rejects admin registration with a wrong admin code", async () => {
    const res = await register("Sneaky", "sneaky@test.com", { role: "admin", managerCode: "wrong" });
    expect(res.statusCode).toBe(403);
  });
});

describe("Auth: login", () => {
  test("correct details return a token", async () => {
    const res = await login("alice@test.com");
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test("wrong password returns 401", async () => {
    const res = await login("alice@test.com", "Wrong@1234");
    expect(res.statusCode).toBe(401);
  });

  test("unknown email returns 401", async () => {
    const res = await login("nobody@test.com");
    expect(res.statusCode).toBe(401);
  });

  test("account locks after 5 wrong attempts", async () => {
    await register("Lock", "lock@test.com");
    let last;
    for (let i = 0; i < 5; i++) last = await login("lock@test.com", "Wrong@1234");
    expect(last.statusCode).toBe(423);
    const correct = await login("lock@test.com");
    expect(correct.statusCode).toBe(423);
  });
});

describe("Auth: session and passwords", () => {
  test("/me returns the logged-in user", async () => {
    const token = await tokenFor("alice@test.com");
    const res = await request(app).get("/api/auth/me").set(auth(token));
    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe("alice@test.com");
  });

  test("/me without a token returns 401", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.statusCode).toBe(401);
  });

  test("refresh without a cookie returns 401", async () => {
    const res = await request(app).post("/api/auth/refresh");
    expect(res.statusCode).toBe(401);
  });

  test("logout works", async () => {
    const res = await request(app).post("/api/auth/logout");
    expect(res.statusCode).toBe(200);
  });

  test("forgot-password gives the same answer for any email", async () => {
    const known = await request(app).post("/api/auth/forgot-password").send({ email: "alice@test.com" });
    const unknown = await request(app).post("/api/auth/forgot-password").send({ email: "ghost@test.com" });
    expect(known.statusCode).toBe(200);
    expect(unknown.statusCode).toBe(200);
    expect(known.body.message).toBe(unknown.body.message);
  });

  test("change-password: wrong current fails, correct works, old password stops working", async () => {
    await register("Pw", "pw@test.com");
    const token = await tokenFor("pw@test.com");
    const NEW = "New@12345";

    const bad = await request(app)
      .put("/api/auth/change-password")
      .set(auth(token))
      .send({ currentPassword: "Wrong@1234", newPassword: NEW });
    expect(bad.statusCode).toBe(401);

    const good = await request(app)
      .put("/api/auth/change-password")
      .set(auth(token))
      .send({ currentPassword: PASS, newPassword: NEW });
    expect(good.statusCode).toBe(200);

    expect((await login("pw@test.com", PASS)).statusCode).toBe(401);
    expect((await login("pw@test.com", NEW)).statusCode).toBe(200);
  });
});

// -------------------------------------------- TEAMS, PROJECTS, TASKS
describe("Teams, projects and tasks", () => {
  let admin, manager, member, outsider;
  let teamId, projectId, taskId;

  beforeAll(async () => {
    for (const [n, e] of [
      ["Admin", "admin@test.com"],
      ["Manager", "manager@test.com"],
      ["Member", "member@test.com"],
      ["Outsider", "outsider@test.com"],
      ["Extra", "extra@test.com"],
    ]) {
      await register(n, e);
    }
    await User.updateOne({ email: "admin@test.com" }, { role: "admin" });
    admin = await tokenFor("admin@test.com");

    const team = await request(app)
      .post("/api/teams")
      .set(auth(admin))
      .send({ name: "Alpha", managerId: await idOf("manager@test.com") });
    expect(team.statusCode).toBe(201);
    teamId = team.body.id;

    const add = await request(app)
      .post(`/api/teams/${teamId}/members`)
      .set(auth(admin))
      .send({ userId: await idOf("member@test.com"), role: "member" });
    expect(add.statusCode).toBe(200);

    // log in after memberships exist so every token knows the user's teams
    manager = await tokenFor("manager@test.com");
    member = await tokenFor("member@test.com");
    outsider = await tokenFor("outsider@test.com");

    const project = await request(app)
      .post("/api/projects")
      .set(auth(manager))
      .send({ teamId, name: "Website" });
    expect(project.statusCode).toBe(201);
    projectId = project.body.id;
  });

  describe("Teams", () => {
    test("a normal user cannot create a team", async () => {
      const res = await request(app).post("/api/teams").set(auth(member)).send({ name: "Beta" });
      expect(res.statusCode).toBe(403);
    });

    test("duplicate team name returns 409", async () => {
      const res = await request(app).post("/api/teams").set(auth(admin)).send({ name: "Alpha" });
      expect(res.statusCode).toBe(409);
    });

    test("team name that is too short returns 400", async () => {
      const res = await request(app).post("/api/teams").set(auth(admin)).send({ name: "A" });
      expect(res.statusCode).toBe(400);
    });

    test("a member sees their own team", async () => {
      const res = await request(app).get("/api/teams").set(auth(member));
      expect(res.statusCode).toBe(200);
      expect(res.body.some((t) => t.name === "Alpha")).toBe(true);
    });

    test("an outsider does not see the team", async () => {
      const res = await request(app).get("/api/teams").set(auth(outsider));
      expect(res.statusCode).toBe(200);
      expect(res.body.some((t) => t.name === "Alpha")).toBe(false);
    });

    test("a plain member cannot add members", async () => {
      const res = await request(app)
        .post(`/api/teams/${teamId}/members`)
        .set(auth(member))
        .send({ userId: await idOf("extra@test.com"), role: "member" });
      expect(res.statusCode).toBe(403);
    });

    test("a manager can add a member", async () => {
      const res = await request(app)
        .post(`/api/teams/${teamId}/members`)
        .set(auth(manager))
        .send({ userId: await idOf("extra@test.com"), role: "member" });
      expect(res.statusCode).toBe(200);
    });

    test("a manager cannot appoint another manager", async () => {
      const res = await request(app)
        .post(`/api/teams/${teamId}/members`)
        .set(auth(manager))
        .send({ userId: await idOf("extra@test.com"), role: "manager" });
      expect(res.statusCode).toBe(403);
    });

    test("a manager cannot delete a team", async () => {
      const res = await request(app).delete(`/api/teams/${teamId}`).set(auth(manager));
      expect(res.statusCode).toBe(403);
    });

    test("user directory: member is blocked, manager is allowed", async () => {
      const blocked = await request(app).get("/api/teams/directory").set(auth(member));
      const allowed = await request(app).get("/api/teams/directory").set(auth(manager));
      expect(blocked.statusCode).toBe(403);
      expect(allowed.statusCode).toBe(200);
      expect(Array.isArray(allowed.body)).toBe(true);
    });
  });

  describe("Projects", () => {
    test("a plain member cannot create a project", async () => {
      const res = await request(app)
        .post("/api/projects")
        .set(auth(member))
        .send({ teamId, name: "Sneaky project" });
      expect(res.statusCode).toBe(403);
    });

    test("project name that is too short returns 400", async () => {
      const res = await request(app)
        .post("/api/projects")
        .set(auth(manager))
        .send({ teamId, name: "A" });
      expect(res.statusCode).toBe(400);
    });

    test("a team member sees the project", async () => {
      const res = await request(app).get("/api/projects").set(auth(member));
      expect(res.statusCode).toBe(200);
      expect(res.body.some((p) => p.name === "Website")).toBe(true);
    });

    test("an outsider does not see the project", async () => {
      const res = await request(app).get("/api/projects").set(auth(outsider));
      expect(res.body.some((p) => p.name === "Website")).toBe(false);
    });
  });

  describe("Tasks", () => {
    const title = "Write report";

    test("creating a task without a project returns 400", async () => {
      const res = await request(app).post("/api/tasks").set(auth(member)).send({ title });
      expect(res.statusCode).toBe(400);
    });

    test("an outsider cannot create a task in the team", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .set(auth(outsider))
        .send({ title, project: projectId });
      expect(res.statusCode).toBe(403);
    });

    test("a team member can create a task", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .set(auth(member))
        .send({ title, project: projectId });
      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe(title);
      taskId = String((await Task.findOne({ title }))._id);
    });

    test("a team member sees the task, an outsider does not", async () => {
      const mine = await request(app).get("/api/tasks").set(auth(member));
      const theirs = await request(app).get("/api/tasks").set(auth(outsider));
      expect(mine.body.some((t) => t.title === title)).toBe(true);
      expect(theirs.body.some((t) => t.title === title)).toBe(false);
    });

    test("an outsider cannot edit or delete the task", async () => {
      const edit = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set(auth(outsider))
        .send({ title: "Hacked" });
      const del = await request(app).delete(`/api/tasks/${taskId}`).set(auth(outsider));
      expect(edit.statusCode).toBe(403);
      expect(del.statusCode).toBe(403);
    });

    test("editing a task with an invalid id returns 404", async () => {
      const res = await request(app).put("/api/tasks/not-an-id").set(auth(member)).send({ title: "x" });
      expect(res.statusCode).toBe(404);
    });

    test("the creator can edit their task", async () => {
      const res = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set(auth(member))
        .send({ title: "Write final report" });
      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe("Write final report");
    });

    test("the team manager can edit a member's task", async () => {
      const res = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set(auth(manager))
        .send({ description: "Reviewed by manager" });
      expect(res.statusCode).toBe(200);
    });

    test("a project that still has tasks cannot be deleted", async () => {
      const res = await request(app).delete(`/api/projects/${projectId}`).set(auth(manager));
      expect(res.statusCode).toBe(400);
    });

    test("the creator can delete the task, then it is gone", async () => {
      const del = await request(app).delete(`/api/tasks/${taskId}`).set(auth(member));
      expect(del.statusCode).toBe(200);
      const again = await request(app).delete(`/api/tasks/${taskId}`).set(auth(member));
      expect(again.statusCode).toBe(404);
    });
  });

  describe("Project deletion", () => {
    test("a plain member cannot delete a project", async () => {
      const res = await request(app).delete(`/api/projects/${projectId}`).set(auth(member));
      expect(res.statusCode).toBe(403);
    });

    test("a manager can delete an empty project", async () => {
      const created = await request(app)
        .post("/api/projects")
        .set(auth(manager))
        .send({ teamId, name: "Temporary" });
      expect(created.statusCode).toBe(201);
      const del = await request(app).delete(`/api/projects/${created.body.id}`).set(auth(manager));
      expect(del.statusCode).toBe(200);
    });
  });
});