import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";

const API =
  import.meta.env.VITE_API_URL || "https://pulsework-ai-awt3.onrender.com/api";
const SOCKET_URL = API.replace(/\/api\/?$/, "");

/* ---------- Auth helpers (access token lives in memory only) ---------- */

let accessToken = null;
let refreshing = null;

const refreshAccess = () => {
  refreshing ||= fetch(`${API}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  })
    .then(async (r) => {
      if (!r.ok) return null;
      const d = await r.json();
      accessToken = d.token;
      return d;
    })
    .catch(() => null)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

const authFetch = async (path, opts = {}) => {
  const run = () =>
    fetch(`${API}${path}`, {
      ...opts,
      credentials: "include",
      headers: {
        ...(opts.body && !(opts.body instanceof FormData)
          ? { "Content-Type": "application/json" }
          : {}),
        Authorization: `Bearer ${accessToken}`,
        ...opts.headers,
      },
    });
  let res = await run();
  if (res.status === 401 && (await refreshAccess())) res = await run();
  if (res.status === 401) window.dispatchEvent(new Event("pw-logout"));
  return res;
};

async function postJson(path, body) {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Start the backend on port 5000.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}

/* ---------- Shared styles and data ---------- */

const btn = "bg-[#262626] text-white hover:bg-[#404040]";
const btnLg = `${btn} h-12 px-7 text-base`;
const link = "font-medium text-[#9B2C3F] hover:underline";

const features = [
  [
    "Task management",
    "Create, assign and track tasks in one shared workspace",
    "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  ],
  [
    "AI task summaries",
    "Get short summaries of tasks and project updates.",
    "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z",
  ],
  [
    "Document assistant",
    "Upload a document and ask questions about it.",
    "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5",
  ],
  [
    "Dashboard",
    "See task progress, priorities and team activity at a glance.",
    "M3 3v18h18M7 15v3M12 10v8M17 6v12",
  ],
  [
    "Team collaboration",
    "Chat with your team and get notified of changes.",
    "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  ],
  [
    "Access control",
    "Manage users and permissions for your organization.",
    "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  ],
];

const steps = [
  [
    "Create your workspace",
    "Register, log in and set up the projects your team is working on.",
  ],
  [
    "Add tasks and documents",
    "Assign tasks with priorities and due dates, and upload project files.",
  ],
  [
    "Let AI help",
    "Get quick summaries and ask questions instead of searching through pages.",
  ],
];

const stats = [
  ["Pending", "1"],
  ["In progress", "2"],
  ["Completed", "1"],
];
const rows = [
  ["Design workspace dashboard", "High", "In progress"],
  ["Prepare project documentation", "Medium", "Pending"],
  ["Complete authentication module", "High", "Completed"],
];

function Icon({ d, className = "h-6 w-6" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}

const go = (id) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

function Photo({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <div
        className={`flex items-center justify-center bg-stone-200 text-stone-500 ${className}`}
      >
        {alt}
      </div>
    );
  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

function Showcase({ title, text, points, children, flip }) {
  return (
    <div
      className={`grid items-center gap-14 lg:grid-cols-2 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}
    >
      <div>
        <h3 className="text-2xl font-bold text-[#262626] md:text-3xl">
          {title}
        </h3>
        <p className="mt-4 max-w-lg text-lg leading-7">{text}</p>
        <ul className="mt-6 space-y-3">
          {points.map((p) => (
            <li key={p} className="flex items-center gap-3 text-[#262626]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#9B2C3F]/10 text-[#9B2C3F]">
                <Icon d="M5 12l5 5L20 7" className="h-4 w-4" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

const chip = {
  High: "bg-red-50 text-red-700",
  Medium: "bg-amber-50 text-amber-700",
};

function LandingPage({ navigate }) {
  return (
    <div className="min-h-screen bg-white text-base text-[#52525B]">
      <nav className="sticky top-0 z-30 border-b border-[#E7E5E4] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">
          <span className="flex items-center gap-2 text-2xl font-bold text-[#262626]">
            <img src="/logo.png" alt="" className="h-8 w-auto" />
            PulseWorks
          </span>
          <div className="hidden items-center gap-8 font-medium md:flex">
            <button
              onClick={() => go("features")}
              className="hover:text-[#262626]"
            >
              Features
            </button>
            <button onClick={() => go("how")} className="hover:text-[#262626]">
              How it works
            </button>
            <button
              onClick={() => go("preview")}
              className="hover:text-[#262626]"
            >
              Dashboard
            </button>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              className="text-base text-[#262626]"
              onClick={() => navigate("login")}
            >
              Login
            </Button>
            <Button
              className={`${btn} text-base`}
              onClick={() => navigate("register")}
            >
              Register
            </Button>
          </div>
        </div>
      </nav>

      <section className="bg-[#F4F4F2]">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-16 md:px-10 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D6D3D1] bg-white px-4 py-1.5 text-sm font-medium text-[#262626]">
              <span className="h-2 w-2 rounded-full bg-[#9B2C3F]" />
              Task management with an AI assistant
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.15] text-[#262626] md:text-5xl">
              One workspace for your team's tasks and documents!!
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-7">
              PulseWorks brings tasks, projects and team chat together, with an
              AI assistant that summarizes work and answers questions about your
              files.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Button className={btnLg} onClick={() => navigate("register")}>
                Create an account
              </Button>
              <Button
                variant="outline"
                className="h-12 border-[#262626] bg-transparent px-7 text-base text-[#262626]"
                onClick={() => go("features")}
              >
                See features
              </Button>
            </div>
          </div>

          <div className="relative pb-6 lg:pl-6">
            <Photo
              src="https://images.pexels.com/photos/3184319/pexels-photo-3184319.jpeg?auto=compress&cs=tinysrgb&w=1200"
              alt="Team working together"
              className="h-[440px] w-full rounded-2xl shadow-xl"
            />
            <div className="absolute -bottom-0 left-4 w-64 rounded-xl border border-[#E7E5E4] bg-white p-4 shadow-xl lg:-left-2">
              <p className="font-semibold text-[#262626]">
                Design workspace dashboard
              </p>
              <p className="mt-1 text-sm">Due 5 Dec · High priority</p>
              <div className="mt-3 h-2 rounded bg-stone-100">
                <div className="h-2 w-[70%] rounded bg-[#9B2C3F]" />
              </div>
            </div>
            <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#262626] shadow-lg">
              <Icon
                d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"
                className="h-4 w-4 text-[#9B2C3F]"
              />
              AI summary ready
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="px-6 py-24 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-[#262626] md:text-4xl">
              Everything your team needs to stay on track
            </h2>
            <p className="mt-4 text-lg">
              Six tools in one workspace, so you don't have to switch between
              apps.
            </p>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([title, text, d]) => (
              <div
                key={title}
                className="rounded-xl border border-[#E7E5E4] bg-white p-7 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#9B2C3F]/10 text-[#9B2C3F]">
                  <Icon d={d} />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-[#262626]">
                  {title}
                </h3>
                <p className="mt-2 leading-7">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="bg-[#F4F4F2] px-6 py-24 md:px-10">
        <div className="mx-auto max-w-7xl">
          <h2 className="mx-auto max-w-2xl text-center text-3xl font-bold text-[#262626] md:text-4xl">
            Get started in three steps
          </h2>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map(([title, text], i) => (
              <div key={title} className="text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#262626] text-xl font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-xl font-semibold text-[#262626]">
                  {title}
                </h3>
                <p className="mx-auto mt-2 max-w-xs leading-7">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-28 px-6 py-24 md:px-10">
        <Showcase
          title="Ask questions about your documents"
          text="Upload a project document and ask the AI assistant what it says. Find answers in seconds instead of reading every page."
          points={[
            "Upload project files in one place",
            "Ask questions in plain language",
            "Get short, relevant answers",
          ]}
        >
          <Photo
            src="https://images.pexels.com/photos/3184635/pexels-photo-3184635.jpeg?auto=compress&cs=tinysrgb&w=1200"
            alt="Reviewing documents"
            className="relative h-96 w-full rounded-2xl shadow-lg"
          />
        </Showcase>
        <Showcase
          flip
          title="Keep your whole team in sync"
          text="Assign work, chat with teammates and get notified when something changes, so nothing gets lost."
          points={[
            "Assign tasks with priority and due date",
            "Chat with teammates",
            "Get notified when work changes",
          ]}
        >
          <Photo
            src="https://images.pexels.com/photos/3184663/pexels-photo-3184663.jpeg?auto=compress&cs=tinysrgb&w=1200"
            alt="Team meeting"
            className="relative h-96 w-full rounded-2xl shadow-lg"
          />
        </Showcase>
      </section>

      <section
        id="preview"
        className="bg-[#262626] px-6 py-24 text-white md:px-10"
      >
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="text-3xl font-bold md:text-4xl">
            See your whole workspace at a glance
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-stone-300">
            Track what is pending, in progress and completed from a single
            dashboard.
          </p>
          <div className="mt-12 overflow-hidden rounded-xl border border-white/10 bg-white text-left text-[#262626] shadow-2xl">
            <div className="flex items-center gap-2 border-b border-[#E7E5E4] bg-[#F4F4F2] px-5 py-3">
              <span className="h-3 w-3 rounded-full bg-stone-300" />
              <span className="h-3 w-3 rounded-full bg-stone-300" />
              <span className="h-3 w-3 rounded-full bg-stone-300" />
              <span className="ml-3 text-sm text-stone-500">
                PulseWorks · Dashboard
              </span>
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-3">
              {stats.map(([label, n]) => (
                <div
                  key={label}
                  className="rounded-lg border border-[#E7E5E4] p-5"
                >
                  <p className="text-sm text-stone-500">{label}</p>
                  <p className="mt-1 text-3xl font-bold">{n}</p>
                </div>
              ))}
            </div>
            <div className="px-6 pb-6">
              {rows.map(([title, priority, status]) => (
                <div
                  key={title}
                  className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E5E4] py-4"
                >
                  <span className="font-medium">{title}</span>
                  <span className="flex items-center gap-3 text-sm">
                    <span
                      className={`rounded px-2 py-1 font-medium ${chip[priority]}`}
                    >
                      {priority}
                    </span>
                    <span className="w-24 text-stone-500">{status}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-24 text-center md:px-10">
        <h2 className="mx-auto max-w-2xl text-3xl font-bold text-[#262626] md:text-4xl">
          Ready to organize your work?
        </h2>
        <p className="mt-4 text-lg">
          Create an account and set up your workspace in minutes.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button className={btnLg} onClick={() => navigate("register")}>
            Create an account
          </Button>
          <Button
            variant="outline"
            className="h-12 border-[#262626] px-7 text-base text-[#262626]"
            onClick={() => navigate("login")}
          >
            Login
          </Button>
        </div>
      </section>

      <footer className="border-t border-[#E7E5E4] bg-[#F4F4F2] px-6 py-12 md:px-10">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          <div>
            <span className="text-xl font-bold text-[#262626]">PulseWorks</span>
            <p className="mt-3 max-w-xs">
              Tasks, documents and teamwork in one workspace.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#262626]">Product</p>
            <button
              onClick={() => go("features")}
              className="mt-3 block hover:text-[#262626]"
            >
              Features
            </button>
            <button
              onClick={() => go("how")}
              className="mt-2 block hover:text-[#262626]"
            >
              How it works
            </button>
          </div>
          <div>
            <p className="font-semibold text-[#262626]">Account</p>
            <button
              onClick={() => navigate("login")}
              className="mt-3 block hover:text-[#262626]"
            >
              Login
            </button>
            <button
              onClick={() => navigate("register")}
              className="mt-2 block hover:text-[#262626]"
            >
              Register
            </button>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-7xl border-t border-[#E7E5E4] pt-6 text-sm">
          © 2026 PulseWorks. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

/* ---------- Auth pages ---------- */

function Field({
  id,
  label,
  type = "text",
  placeholder,
  className = "",
  value,
  onChange,
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className={`space-y-2 ${className}`}>
      <Label htmlFor={id} className="text-base text-[#262626]">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={isPassword && show ? "text" : type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required
          className={`h-12 text-base ${isPassword ? "pr-16" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 px-4 text-sm font-medium text-[#52525B] hover:text-[#262626]"
          >
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </div>
  );
}

function FontStyle() {
  return (
    <style>{`@import url("https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap");
body { font-family: "IBM Plex Sans", system-ui, sans-serif; }`}</style>
  );
}

function AuthBackground() {
  return (
    <>
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url(https://images.pexels.com/photos/1181318/pexels-photo-1181318.jpeg?auto=compress&cs=tinysrgb&w=1600)",
        }}
      />
      <div className="absolute inset-0 bg-[#262626]/85" />
    </>
  );
}

function SideCards() {
  const glass =
    "absolute hidden w-64 rounded-xl border border-white/15 bg-white/10 p-5 text-sm text-white shadow-lg backdrop-blur xl:block";
  return (
    <div className={`${glass} -left-80 top-8`}>
      <p className="font-semibold">Today's tasks</p>
      {[
        ["Design dashboard", "bg-amber-400"],
        ["Write documentation", "bg-stone-300"],
        ["Auth module", "bg-emerald-400"],
      ].map(([t, c]) => (
        <p key={t} className="mt-3 flex items-center gap-2 text-white/80">
          <span className={`h-2 w-2 rounded-full ${c}`} />
          {t}
        </p>
      ))}
    </div>
  );
}

function AuthShell({ navigate, width, showCards, children }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#262626] text-base text-[#52525B]">
      <AuthBackground />
      <header className="relative z-10 flex items-center justify-between px-6 py-5 text-white md:px-10">
        <button
          onClick={() => navigate("landing")}
          className="text-2xl font-bold"
        >
          PulseWorks
        </button>
        <button
          onClick={() => navigate("landing")}
          className="text-stone-300 hover:text-white"
        >
          Back to home
        </button>
      </header>
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <div className={`relative w-full ${width}`}>
          {showCards && <SideCards />}
          {children}
        </div>
      </main>
      <footer className="relative z-10 px-6 py-6 text-center text-sm text-stone-400">
        © 2026 PulseWorks. All rights reserved.
      </footer>
    </div>
  );
}

function ErrorBox({ message }) {
  if (!message) return null;
  return (
    <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
      {message}
    </p>
  );
}

function LoginPage({ navigate, onLogin, notice }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      onLogin(await postJson("/auth/login", { email, password }));
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <AuthShell navigate={navigate} width="max-w-md" showCards>
      <div className="rounded-2xl bg-white p-8 shadow-2xl md:p-10">
        <h1 className="text-3xl font-bold text-[#262626]">Welcome back</h1>
        <p className="mt-2">Login to open your workspace.</p>
        <form className="mt-8 space-y-5" onSubmit={submit}>
          {notice && (
            <p className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {notice}
            </p>
          )}
          <ErrorBox message={error} />
          <Field
            id="login-email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            id="login-password"
            label="Password"
            type="password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            type="submit"
            disabled={loading}
            className={`${btnLg} w-full`}
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>
        <p className="mt-6 text-center">
          No account yet?{" "}
          <button onClick={() => navigate("register")} className={link}>
            Register
          </button>
        </p>
      </div>
    </AuthShell>
  );
}

function RegisterPage({ navigate, onRegistered }) {
  const [f, setF] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    role: "user",
    managerCode: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const p = f.password;
    if (
      p.length < 8 ||
      !/[a-z]/.test(p) ||
      !/[A-Z]/.test(p) ||
      !/\d/.test(p) ||
      !/[^A-Za-z0-9]/.test(p)
    )
      return setError(
        "Password needs 8+ characters with upper, lower, number and symbol.",
      );
    if (p !== f.confirm) return setError("Passwords do not match.");
    if (f.role === "admin" && !f.managerCode.trim())
      return setError("Enter the admin code to register as an admin.");
    setLoading(true);
    try {
      await postJson("/auth/register", {
        name: f.name,
        email: f.email,
        password: f.password,
        role: f.role,
        managerCode: f.role === "admin" ? f.managerCode : undefined,
      });
      onRegistered();
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <AuthShell navigate={navigate} width="max-w-2xl">
      <div className="mb-8 text-center text-white">
        <h1 className="text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-stone-300">
          Set up access to your team's PulseWorks workspace.
        </p>
      </div>
      <form
        className="grid gap-5 rounded-2xl bg-white p-8 shadow-2xl sm:grid-cols-2 md:p-10"
        onSubmit={submit}
      >
        <div className="sm:col-span-2">
          <ErrorBox message={error} />
        </div>
        <Field
          id="full-name"
          label="Full name"
          placeholder="Your full name"
          value={f.name}
          onChange={set("name")}
        />
        <Field
          id="register-email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={f.email}
          onChange={set("email")}
        />
        <Field
          id="register-password"
          label="Password"
          type="password"
          placeholder="Create a password"
          value={f.password}
          onChange={set("password")}
        />
        <Field
          id="confirm-password"
          label="Confirm password"
          type="password"
          placeholder="Repeat your password"
          value={f.confirm}
          onChange={set("confirm")}
        />
        <div className="space-y-2">
          <label
            htmlFor="register-role"
            className="text-base font-medium text-[#262626]"
          >
            Role
          </label>
          <select
            id="register-role"
            value={f.role}
            onChange={set("role")}
            className="h-12 w-full rounded-md border border-[#E0DEDA] bg-white px-3 text-base"
          >
            <option value="user">Employee</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        {f.role === "admin" && (
          <Field
            id="manager-code"
            label="Admin code"
            type="password"
            placeholder="Code from your organization"
            value={f.managerCode}
            onChange={set("managerCode")}
          />
        )}
        <p className="text-sm text-stone-500 sm:col-span-2">
          Use 8+ characters with an uppercase letter, a lowercase letter, a
          number and a symbol.
        </p>
        <Button
          type="submit"
          disabled={loading}
          className={`${btnLg} sm:col-span-2`}
        >
          {loading ? "Creating..." : "Create account"}
        </Button>
        <p className="text-center sm:col-span-2">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("login")}
            className={link}
          >
            Login
          </button>
        </p>
      </form>
    </AuthShell>
  );
}

/* ---------- Dashboard ---------- */

const nav = [
  "Dashboard",
  "All tasks",
  "My tasks",
  "Projects",
  "Teams",
  "Chat",
  "AI assistant",
  "Documents",
  "Activity",
];
const navIcon = {
  Dashboard: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  "All tasks":
    "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  "My tasks":
    "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  Projects:
    "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  Teams:
    "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  Documents:
    "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6",
  Activity: "M22 12h-4l-3 9L9 3l-3 9H2",
  Chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  "AI assistant": "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z",
  Users: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
};
const AI_PROMPTS = [
  "Summarize the current task status",
  "What is overdue?",
  "What should we focus on this week?",
  "Who has the most open tasks?",
];
const priorities = ["High", "Medium", "Low"];
const statuses = ["Pending", "In progress", "Completed"];

const priorityHint = {
  High: "Urgent. Other work depends on it or it has a close deadline.",
  Medium: "Important, but can be planned into the normal schedule.",
  Low: "Nice to have. Do it when higher priority work is done.",
};
const barColor = {
  High: "bg-red-600",
  Medium: "bg-amber-500",
  Low: "bg-stone-400",
};
const chipColor = {
  High: "bg-red-50 text-red-700",
  Medium: "bg-amber-50 text-amber-700",
  Low: "bg-stone-100 text-stone-600",
};

const emptyForm = {
  title: "",
  description: "",
  priority: "Medium",
  project: "",
  assignee: "",
  dueDate: "",
};

const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No due date";

const box = "rounded-xl border border-[#E7E5E4] bg-white shadow-sm";
const input =
  "w-full rounded-lg border border-[#D6D3D1] bg-white px-3 py-2.5 outline-none focus:border-[#9B2C3F] focus:ring-2 focus:ring-[#9B2C3F]/15";
const label = "mb-1.5 block font-medium text-[#262626]";

const todayStr = () => new Date().toLocaleDateString("en-CA");
const isOverdue = (t) =>
  t.status !== "Completed" &&
  t.dueDate &&
  String(t.dueDate).slice(0, 10) < todayStr();
const statusDot = {
  Pending: "bg-stone-400",
  "In progress": "bg-amber-500",
  Completed: "bg-emerald-600",
};
const priorityEdge = {
  High: "border-l-red-600",
  Medium: "border-l-amber-500",
  Low: "border-l-stone-300",
};

function Avatar({ name, className = "bg-[#262626]" }) {
  if (!name || name === "Unassigned")
    return (
      <span
        title="Unassigned"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-dashed border-stone-300 text-xs text-stone-400"
      >
        ?
      </span>
    );
  return (
    <span
      title={name}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${className}`}
    >
      {name.trim()[0].toUpperCase()}
    </span>
  );
}

function StatusControl({ t, canStatus, onStatus }) {
  return canStatus(t) ? (
    <select
      value={t.status}
      onChange={(e) => onStatus(t.id, e.target.value)}
      aria-label="Change status"
      className="rounded-lg border border-[#D6D3D1] bg-white px-2 py-1.5 text-sm"
    >
      {statuses.map((s) => (
        <option key={s}>{s}</option>
      ))}
    </select>
  ) : (
    <span className="inline-flex items-center gap-2 px-2 py-1.5 text-sm text-stone-600">
      <span className={`h-2 w-2 rounded-full ${statusDot[t.status]}`} />
      {t.status}
    </span>
  );
}

function Actions({ t, canEdit, onEdit, onDelete }) {
  if (!canEdit(t)) return null;
  return (
    <span className="flex gap-3 text-sm font-medium">
      <button
        onClick={() => onEdit(t)}
        className="text-[#262626] hover:underline"
      >
        Edit
      </button>
      <button
        onClick={() => onDelete(t.id)}
        className="text-red-600 hover:underline"
      >
        Delete
      </button>
    </span>
  );
}

function TaskRow({ t, canEdit, canStatus, onStatus, onEdit, onDelete }) {
  const done = t.status === "Completed";
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#EFEDEA] px-5 py-4 first:border-t-0 md:grid md:grid-cols-[24px_minmax(0,1fr)_84px_124px_32px_140px_84px] md:items-center">
      <button
        disabled={!canStatus(t)}
        onClick={() => onStatus(t.id, done ? "Pending" : "Completed")}
        aria-label={done ? "Mark as pending" : "Mark as completed"}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 disabled:opacity-40 ${done ? "border-emerald-600 bg-emerald-600 text-white" : "border-[#D6D3D1] text-transparent hover:border-[#9B2C3F]"}`}
      >
        <Icon d="M5 12l5 5L20 7" className="h-3.5 w-3.5" />
      </button>
      <div className="min-w-0 flex-1 basis-56 md:basis-auto">
        <p
          className={`truncate font-medium ${done ? "text-stone-400 line-through" : "text-[#262626]"}`}
        >
          {t.title}
        </p>
        <p className="mt-0.5 truncate text-sm text-stone-500">
          {t.projectName}
        </p>
      </div>
      <span
        className={`justify-self-start rounded-full px-2.5 py-1 text-xs font-medium ${chipColor[t.priority]}`}
      >
        {t.priority}
      </span>
      <span
        className={`text-sm md:w-auto ${isOverdue(t) ? "font-medium text-red-600" : "text-stone-500"}`}
      >
        {isOverdue(t) ? "Overdue · " : ""}
        {formatDate(t.dueDate)}
      </span>
      <Avatar name={t.owner} />
      <div className="[&>*]:w-full">
        <StatusControl t={t} canStatus={canStatus} onStatus={onStatus} />
      </div>
      <div className="justify-self-end">
        <Actions t={t} canEdit={canEdit} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </div>
  );
}

function TaskList({ title, tasks, action, ...p }) {
  return (
    <div className={box}>
      <div className="flex items-center justify-between border-b border-[#EFEDEA] px-5 py-4">
        <h3 className="font-semibold text-[#262626]">{title}</h3>
        {action}
      </div>
      {tasks.length > 0 && (
        <div className="hidden gap-x-4 border-b border-[#EFEDEA] bg-stone-50 px-5 py-2 text-xs font-medium text-stone-500 md:grid md:grid-cols-[24px_minmax(0,1fr)_84px_124px_32px_140px_84px] md:items-center">
          <span />
          <span>Task</span>
          <span>Priority</span>
          <span>Due</span>
          <span>Owner</span>
          <span className="pl-2">Status</span>
          <span />
        </div>
      )}
      {tasks.length === 0 ? (
        <p className="p-8 text-center text-stone-500">
          No tasks yet. Use “New task” to add the first one.
        </p>
      ) : (
        tasks.map((t) => <TaskRow key={t.id} t={t} {...p} />)
      )}
    </div>
  );
}

function TaskCard({ t, canEdit, canStatus, onStatus, onEdit, onDelete }) {
  return (
    <div
      className={`rounded-lg border border-[#E7E5E4] border-l-4 bg-white p-4 shadow-sm ${priorityEdge[t.priority]}`}
    >
      <p className="font-medium text-[#262626]">{t.title}</p>
      {t.description && (
        <p className="mt-1 line-clamp-2 text-sm text-stone-500">
          {t.description}
        </p>
      )}
      <p className="mt-3 text-xs text-stone-500">
        {t.projectName} ·{" "}
        <span className={isOverdue(t) ? "font-medium text-red-600" : ""}>
          {isOverdue(t) ? "Overdue · " : ""}
          {formatDate(t.dueDate)}
        </span>
      </p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2 text-sm">
          <Avatar name={t.owner} />
          <span className="truncate">{t.owner}</span>
        </span>
        <StatusControl t={t} canStatus={canStatus} onStatus={onStatus} />
      </div>
      {canEdit(t) && (
        <div className="mt-3 border-t border-[#EFEDEA] pt-3">
          <Actions
            t={t}
            canEdit={canEdit}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      )}
    </div>
  );
}

function Board({ tasks, ...p }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {statuses.map((s) => {
        const list = tasks.filter((t) => t.status === s);
        return (
          <div key={s} className="rounded-xl bg-[#EAE8E4] p-3">
            <div className="mb-3 flex items-center justify-between px-1">
              <span className="flex items-center gap-2 font-semibold text-[#262626]">
                <span className={`h-2.5 w-2.5 rounded-full ${statusDot[s]}`} />
                {s}
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-sm">
                {list.length}
              </span>
            </div>
            <div className="space-y-3">
              {list.length === 0 && (
                <p className="py-6 text-center text-sm text-stone-500">
                  Nothing here
                </p>
              )}
              {list.map((t) => (
                <TaskCard key={t.id} t={t} {...p} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const fileSize = (b) =>
  b >= 1048576
    ? `${(b / 1048576).toFixed(1)} MB`
    : `${Math.max(1, Math.round(b / 1024))} KB`;
const fileKind = (t = "") =>
  t.startsWith("image/")
    ? "Image"
    : t.includes("pdf")
      ? "PDF"
      : t.includes("word")
        ? "Word document"
        : t.includes("sheet") || t.includes("excel")
          ? "Spreadsheet"
          : "File";

function Dashboard({ user, onLogout }) {
  const [allTasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [view, setView] = useState("Dashboard");
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [scope, setScope] = useState("all");
  const [pjf, setPjf] = useState("all");
  const [chatTeam, setChatTeam] = useState("");
  const [docProject, setDocProject] = useState("");
  const [directory, setDirectory] = useState([]);
  const [tf, setTf] = useState({ name: "", description: "", managerId: "" });
  const [pj, setPj] = useState({ name: "", description: "", teamId: "" });
  const [addSel, setAddSel] = useState({});
  const [aiQ, setAiQ] = useState("");
  const [aiMsgs, setAiMsgs] = useState([]);
  const [aiBusy, setAiBusy] = useState(false);
  const [sumText, setSumText] = useState("");
  const [sumBusy, setSumBusy] = useState(false);
  const [askDoc, setAskDoc] = useState(null);
  const [docQ, setDocQ] = useState("");
  const [docMsgs, setDocMsgs] = useState([]);
  const [docBusy, setDocBusy] = useState(false);
  const aiEndRef = useRef(null);
  const docEndRef = useRef(null);
  const [users, setUsers] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [q, setQ] = useState("");
  const [pf, setPf] = useState("All");
  const [messages, setMessages] = useState([]);
  const [online, setOnline] = useState([]);
  const [unread, setUnread] = useState(0);
  const [toasts, setToasts] = useState([]);
  const [uploads, setUploads] = useState([]); // add this line
  const [live, setLive] = useState(false);
  const [chatText, setChatText] = useState("");
  const viewRef = useRef(view);
  viewRef.current = view;
  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const isAdmin = user?.role === "admin";
  const roleIn = (teamId) =>
    isAdmin ? "manager" : teams.find((x) => x.id === teamId)?.myRole || null;
  const canManage = (teamId) => roleIn(teamId) === "manager";
  const isMgrAnywhere = isAdmin || teams.some((x) => x.myRole === "manager");
  const tasks = allTasks.filter(
    (t) =>
      (scope === "all" || t.team === scope) &&
      (pjf === "all" || t.project === pjf),
  );
  const shownFiles = files.filter(
    (f) =>
      (scope === "all" || f.team === scope) &&
      (pjf === "all" || f.project === pjf),
  );
  const formProject = projects.find((p) => p.id === form.project);
  const formMembers =
    teams.find((x) => x.id === formProject?.team)?.members || [];
  const chatMembers = teams.find((x) => x.id === chatTeam)?.members || [];
  const chatOnline = online.filter((o) =>
    chatMembers.some((m) => m.id === o.id),
  );
  const chatTeamRef = useRef("");

  const canEdit = (t) => canManage(t.team) || t.createdBy === user?.id;
  const canStatus = (t) => canEdit(t) || t.assignee === user?.id;
  const canDeleteDoc = (f) => canManage(f.team) || f.uploadedBy === user?.id;
  const navItems = isAdmin ? [...nav, "Users"] : nav;

  const loadAll = () =>
    Promise.all(
      [
        ["/tasks", setTasks],
        ["/teams", setTeams],
        ["/projects", setProjects],
        ["/documents", setFiles],
      ].map(([path, set]) =>
        authFetch(path)
          .then((r) => r.json())
          .then((d) => Array.isArray(d) && set(d)),
      ),
    );

  useEffect(() => {
    loadAll()
      .catch(() =>
        setApiError("Cannot reach the server. Start the backend on port 5000."),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    authFetch("/users")
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setUsers(d))
      .catch(() => {});
  }, [isAdmin]);

  useEffect(() => {
    if (!isMgrAnywhere) return;
    authFetch("/teams/directory")
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setDirectory(d))
      .catch(() => {});
  }, [isMgrAnywhere]);

  useEffect(() => {
    chatTeamRef.current = chatTeam;
    if (!chatTeam) return;
    authFetch(`/messages?team=${chatTeam}`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setMessages(d))
      .catch(() => {});
  }, [chatTeam]);

  useEffect(() => {
    if (!teams.some((x) => x.id === chatTeam))
      setChatTeam(
        teams.some((x) => x.id === scope) ? scope : teams[0]?.id || "",
      );
    if (!projects.some((p) => p.id === docProject))
      setDocProject(projects[0]?.id || "");
  }, [teams, projects, scope]);

  useEffect(() => {
    const notify = (msg) => {
      const id = Date.now() + Math.random();
      setToasts((p) => [...p, { id, msg }]);
      setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 4500);
    };
    const others = (by) => by && by !== user?.name;
    let retries = 0;

    // token is read again on every (re)connect, so a refreshed token is used
    const socket = io(SOCKET_URL, {
      withCredentials: true,
      auth: (cb) => cb({ token: accessToken }),
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      retries = 0;
      setLive(true);
    });
    socket.on("disconnect", () => setLive(false));
    socket.on("connect_error", async () => {
      setLive(false);
      if (retries++ < 3 && (await refreshAccess())) socket.connect();
    });
    socket.on("presence", setOnline);

    socket.on("task:created", ({ task, by }) => {
      setTasks((p) => (p.some((t) => t.id === task.id) ? p : [task, ...p]));
      if (others(by)) notify(`${by} created “${task.title}”`);
    });
    socket.on("task:updated", ({ task, by }) => {
      setTasks((p) => p.map((t) => (t.id === task.id ? task : t)));
      if (others(by)) notify(`${by} updated “${task.title}”`);
    });
    socket.on("task:deleted", ({ id, title, by }) => {
      setTasks((p) => p.filter((t) => t.id !== id));
      if (others(by)) notify(`${by} deleted “${title}”`);
    });
    socket.on("document:created", ({ doc, by }) => {
      setFiles((p) => (p.some((f) => f.id === doc.id) ? p : [doc, ...p]));
      if (others(by)) notify(`${by} uploaded ${doc.name}`);
    });
    socket.on("document:deleted", ({ id, name, by }) => {
      setFiles((p) => p.filter((f) => f.id !== id));
      if (others(by)) notify(`${by} removed ${name}`);
    });
    socket.on("chat:message", (m) => {
      const same = m.team === chatTeamRef.current;
      if (same)
        setMessages((p) => (p.some((x) => x.id === m.id) ? p : [...p, m]));
      if (!(same && viewRef.current === "Chat") && m.user !== user?.id) {
        setUnread((n) => n + 1);
        notify(`${m.name}: ${m.text.slice(0, 60)}`);
      }
    });
    socket.on("structure:changed", ({ message, by } = {}) => {
      loadAll().catch(() => {});
      if (message && others(by)) notify(message);
    });
    const kicked = () => {
      window.alert(
        "Your account was changed by a manager. Please log in again.",
      );
      window.dispatchEvent(new Event("pw-logout"));
    };
    socket.on("role:changed", kicked);
    socket.on("account:removed", kicked);

    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    if (view === "Chat") setUnread(0);
  }, [view, messages.length]);

  useEffect(() => {
    if (view === "Chat") bottomRef.current?.scrollIntoView();
  }, [messages, view]);

  useEffect(() => {
    if (view === "AI assistant") aiEndRef.current?.scrollIntoView();
  }, [aiMsgs, aiBusy, view]);

  useEffect(() => {
    docEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [docMsgs, docBusy]);

  const change = (e) => {
    const { name, value } = e.target;
    setForm(
      name === "project"
        ? { ...form, project: value, assignee: "" }
        : { ...form, [name]: value },
    );
  };

  const startEdit = (t) => {
    setForm({
      title: t.title,
      description: t.description,
      priority: t.priority,
      project: t.project,
      assignee: t.assignee || "",
      dueDate: t.dueDate ? String(t.dueDate).slice(0, 10) : "",
    });
    setEditingId(t.id);
    setErrors({});
    setFormOpen(true);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setFormOpen(false);
  };

  const ask = async (path, body) => {
    const res = await authFetch(path, {
      method: "POST",
      body: JSON.stringify(body),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok)
      throw new Error(
        d.message || "The AI assistant is unavailable right now.",
      );
    return d.answer;
  };
  const aiScope = () => ({
    team: scope !== "all" ? scope : undefined,
    project: pjf !== "all" ? pjf : undefined,
  });
  const askTasks = async (question) => {
    const text = question.trim();
    if (!text || aiBusy) return;
    const history = aiMsgs
      .filter((m) => !m.error)
      .map((m) => ({ role: m.role, text: m.text }));
    setAiMsgs((m) => [...m, { role: "user", text }]);
    setAiQ("");
    setAiBusy(true);
    try {
      const answer = await ask("/ai/ask", {
        question: text,
        history,
        ...aiScope(),
      });
      setAiMsgs((m) => [...m, { role: "ai", text: answer }]);
    } catch (err) {
      setAiMsgs((m) => [...m, { role: "ai", text: err.message, error: true }]);
    }
    setAiBusy(false);
  };
  const makeSummary = async () => {
    setSumBusy(true);
    setSumText("");
    try {
      setSumText(
        await ask("/ai/ask", {
          question:
            "Give a short summary of the current task status: what is done, in progress, overdue, and what needs attention.",
          ...aiScope(),
        }),
      );
    } catch (err) {
      setSumText(err.message);
    }
    setSumBusy(false);
  };
  const askDocument = async (e) => {
    e.preventDefault();
    const text = docQ.trim();
    if (!askDoc || !text || docBusy) return;
    const history = docMsgs
      .filter((m) => !m.error)
      .map((m) => ({ role: m.role, text: m.text }));
    setDocMsgs((m) => [...m, { role: "user", text }]);
    setDocQ("");
    setDocBusy(true);
    try {
      const answer = await ask("/ai/ask-document", {
        documentId: askDoc.id,
        question: text,
        history,
      });
      setDocMsgs((m) => [...m, { role: "ai", text: answer }]);
    } catch (err) {
      setDocMsgs((m) => [...m, { role: "ai", text: err.message, error: true }]);
    }
    setDocBusy(false);
  };

  const sendChat = (e) => {
    e.preventDefault();
    const text = chatText.trim();
    if (!text || !chatTeam) return;
    socketRef.current?.emit(
      "chat:send",
      { teamId: chatTeam, text },
      (res) => res?.error && setApiError(res.error),
    );
    setChatText("");
  };

  const openNew = () => {
    const first = projects.find((p) => scope === "all" || p.team === scope);
    if (!first)
      return setApiError("Create a project first. Open the Projects page.");
    setApiError("");
    setForm({ ...emptyForm, project: pjf !== "all" ? pjf : first.id });
    setEditingId(null);
    setErrors({});
    setFormOpen(true);
  };

  const addTask = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.title.trim()) found.title = "Enter a task title.";
    if (form.description.trim().length < 20)
      found.description = "Describe the task in at least 20 characters.";
    if (!form.project) found.project = "Choose a project.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      const url = editingId ? `/tasks/${editingId}` : "/tasks";
      const res = await authFetch(url, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify({
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setApiError(d.message || "Could not save the task.");
        setSaving(false);
        return;
      }
      const saved = await res.json();
      setTasks((p) =>
        editingId
          ? p.map((t) => (t.id === editingId ? saved : t))
          : p.some((t) => t.id === saved.id)
            ? p
            : [saved, ...p],
      );
      setForm(emptyForm);
      setEditingId(null);
      setFormOpen(false);
      setApiError("");
    } catch {
      setApiError(
        "Could not save the task. Check that the backend is running.",
      );
    }
    setSaving(false);
  };

  const changeStatus = async (id, status) => {
    try {
      const res = await authFetch(`/tasks/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setTasks((p) => p.map((t) => (t.id === id ? updated : t)));
    } catch {
      setApiError("Could not update the task.");
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      const res = await authFetch(`/tasks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setTasks((p) => p.filter((t) => t.id !== id));
      if (editingId === id) cancelEdit();
    } catch {
      setApiError("Could not delete the task.");
    }
  };

  const call = async (path, method, body) => {
    try {
      const res = await authFetch(path, {
        method,
        body: body ? JSON.stringify(body) : undefined,
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.message || "Something went wrong.");
      setApiError("");
      return d;
    } catch (err) {
      setApiError(err.message);
      return null;
    }
  };
  const putTeam = (d) => setTeams((p) => p.map((x) => (x.id === d.id ? d : x)));

  const createTeam = async (e) => {
    e.preventDefault();
    const d = await call("/teams", "POST", tf);
    if (d) {
      setTeams((p) => [...p, d].sort((a, b) => a.name.localeCompare(b.name)));
      setTf({ name: "", description: "", managerId: "" });
    }
  };
  const deleteTeam = async (id) => {
    if (!window.confirm("Delete this team?")) return;
    if (await call(`/teams/${id}`, "DELETE"))
      setTeams((p) => p.filter((x) => x.id !== id));
  };
  const addToTeam = async (teamId) => {
    if (!addSel[teamId]) return;
    const d = await call(`/teams/${teamId}/members`, "POST", {
      userId: addSel[teamId],
      role: "member",
    });
    if (d) {
      putTeam(d);
      setAddSel({ ...addSel, [teamId]: "" });
    }
  };
  const setMemberRole = async (teamId, userId, role) => {
    const d = await call(`/teams/${teamId}/members`, "POST", { userId, role });
    if (d) putTeam(d);
  };
  const removeFromTeam = async (teamId, userId) => {
    if (!window.confirm("Remove this person from the team?")) return;
    const d = await call(`/teams/${teamId}/members/${userId}`, "DELETE");
    if (d) putTeam(d);
  };
  const createProject = async (e) => {
    e.preventDefault();
    const d = await call("/projects", "POST", pj);
    if (d) {
      setProjects((p) =>
        [...p, d].sort((a, b) => a.name.localeCompare(b.name)),
      );
      setPj({ name: "", description: "", teamId: pj.teamId });
    }
  };
  const deleteProject = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    if (await call(`/projects/${id}`, "DELETE"))
      setProjects((p) => p.filter((x) => x.id !== id));
  };

  const changeRole = async (id, role) => {
    try {
      const res = await authFetch(`/users/${id}/role`, {
        method: "PUT",
        body: JSON.stringify({ role }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.message);
      setUsers(users.map((u) => (u.id === id ? d : u)));
      setApiError("");
    } catch (err) {
      setApiError(err.message || "Could not change the role.");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user? They will be logged out.")) return;
    try {
      const res = await authFetch(`/users/${id}`, { method: "DELETE" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.message);
      setUsers(users.filter((u) => u.id !== id));
      setApiError("");
    } catch (err) {
      setApiError(err.message || "Could not delete the user.");
    }
  };

  const addFiles = async (list) => {
    if (!docProject) return setApiError("Create or choose a project first.");

    // change one upload's status in the list
    const setStatus = (id, status, msg = "") =>
      setUploads((p) =>
        p.map((u) => (u.id === id ? { ...u, status, msg } : u)),
      );
    // remove an upload from the list after a few seconds
    const hideLater = (id, ms) =>
      setTimeout(() => setUploads((p) => p.filter((u) => u.id !== id)), ms);

    for (const f of Array.from(list)) {
      const id = Date.now() + Math.random();
      setUploads((p) => [
        ...p,
        { id, name: f.name, status: "uploading", msg: "" },
      ]);

      if (f.size > 10 * 1024 * 1024) {
        setStatus(id, "error", "Larger than 10 MB");
        hideLater(id, 6000);
        continue;
      }
      const fd = new FormData();
      fd.append("projectId", docProject);
      fd.append("file", f);
      try {
        const res = await authFetch("/documents", { method: "POST", body: fd });
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          throw new Error(d.message);
        }
        const doc = await res.json();
        setFiles((prev) =>
          prev.some((x) => x.id === doc.id) ? prev : [doc, ...prev],
        );
        setStatus(id, "done");
        hideLater(id, 3000);
      } catch (err) {
        setStatus(id, "error", err.message || "Upload failed");
        hideLater(id, 6000);
      }
    }
  };

  const removeFile = async (id) => {
    if (!window.confirm("Delete this document?")) return;
    try {
      const res = await authFetch(`/documents/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setFiles((prev) => prev.filter((x) => x.id !== id));
    } catch {
      setApiError("Could not delete the document.");
    }
  };

  const count = (key, value) => tasks.filter((t) => t[key] === value).length;
  const recent = tasks.slice(0, 6);
  const percent = (n, total) => (total ? Math.round((n / total) * 100) : 0);

  const done = count("status", "Completed");
  const overdue = tasks.filter(isOverdue).length;
  const completion = percent(done, tasks.length);
  const statCards = [
    [
      "Open tasks",
      tasks.length - done,
      "bg-stone-400",
      `${tasks.length} in total`,
    ],
    [
      "In progress",
      count("status", "In progress"),
      "bg-amber-500",
      "being worked on",
    ],
    ["Overdue", overdue, "bg-red-600", "past the due date"],
    ["Completed", done, "bg-emerald-600", `${completion}% done`],
  ];
  const firstName = user?.name?.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const title = view === "Dashboard" ? `${greeting}, ${firstName}` : view;
  const subtitle =
    view === "Dashboard"
      ? new Date().toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "";
  const myTasks = tasks.filter((t) => t.assignee === user?.id);
  const shown = tasks.filter(
    (t) =>
      (pf === "All" || t.priority === pf) &&
      `${t.title} ${t.description} ${t.projectName} ${t.owner}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const tp = {
    canEdit,
    canStatus,
    onStatus: changeStatus,
    onEdit: startEdit,
    onDelete: deleteTask,
  };

  return (
    <div className="flex min-h-screen bg-[#F4F4F2] text-base text-[#52525B]">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-[#262626] text-stone-300 md:flex">
        <div className="flex items-center gap-3 px-6 py-6">
          <img src="/logo.png" alt="PulseWorks" className="h-9 w-auto" />
          <span className="text-xl font-bold text-white">PulseWorks</span>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {navItems.map((item) => (
            <button
              key={item}
              onClick={() => setView(item)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-white/10 hover:text-white ${view === item ? "bg-white/10 font-semibold text-white shadow-[inset_3px_0_0_#9B2C3F]" : ""}`}
            >
              <Icon d={navIcon[item]} className="h-5 w-5" />
              {item}
              {item === "Chat" && unread > 0 && (
                <span className="ml-auto rounded-full bg-[#9B2C3F] px-2 py-0.5 text-xs font-semibold text-white">
                  {unread}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="m-3 rounded-xl bg-white/5 p-4">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name} className="bg-[#9B2C3F]" />
            <div className="min-w-0">
              <p className="truncate font-medium text-white">{user?.name}</p>
              <p className="text-xs text-stone-400">
                {isAdmin ? "Admin" : "Employee"}
              </p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="mt-3 w-full rounded-lg border border-white/15 py-2 text-sm font-medium text-white hover:bg-white/10"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between bg-[#262626] px-4 py-3 text-white md:hidden">
          <span className="font-bold">PulseWorks</span>
          <button
            onClick={onLogout}
            className="rounded border border-white/20 px-3 py-1 text-sm"
          >
            Logout
          </button>
        </div>
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5E4] bg-[#F4F4F2]/90 px-6 py-4 backdrop-blur md:px-8">
          <div>
            <h1 className="text-2xl font-bold text-[#262626]">{title}</h1>
            {subtitle && <p className="text-sm text-stone-500">{subtitle}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={scope}
              onChange={(e) => {
                setScope(e.target.value);
                setPjf("all");
              }}
              aria-label="Team"
              className="rounded-lg border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
            >
              <option value="all">
                {isAdmin ? "All teams" : "All my teams"}
              </option>
              {teams.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
            <select
              value={pjf}
              onChange={(e) => setPjf(e.target.value)}
              aria-label="Project"
              className="rounded-lg border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
            >
              <option value="all">All projects</option>
              {projects
                .filter((x) => scope === "all" || x.team === scope)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
            </select>
            <span className="flex items-center gap-2 text-sm text-stone-500">
              <span
                className={`h-2.5 w-2.5 rounded-full ${live ? "bg-emerald-500" : "bg-stone-300"}`}
              />
              {live ? "Live" : "Offline"}
            </span>
            <Button onClick={openNew} className={`${btn} h-11 px-5 text-base`}>
              + New task
            </Button>
          </div>
        </header>

        <main className="min-w-0 flex-1 space-y-6 p-6 md:p-8">
          <div className="flex gap-2 overflow-x-auto md:hidden">
            {navItems.map((item) => (
              <button
                key={item}
                onClick={() => setView(item)}
                className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${view === item ? "border-[#262626] bg-[#262626] text-white" : "border-[#E0DEDA] bg-white"}`}
              >
                {item}
              </button>
            ))}
          </div>

          {apiError && <ErrorBox message={apiError} />}
          {loading && <p>Loading tasks...</p>}

          {view === "Dashboard" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map(([name, n, dotColor, hint]) => (
                  <div key={name} className={`${box} p-5`}>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-stone-500">
                        {name}
                      </p>
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${dotColor}`}
                      />
                    </div>
                    <p
                      className={`mt-3 text-3xl font-bold ${name === "Overdue" && n > 0 ? "text-red-600" : "text-[#262626]"}`}
                    >
                      {n}
                    </p>
                    <p className="mt-1 text-sm text-stone-500">{hint}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 xl:grid-cols-3">
                <div className="xl:col-span-2">
                  <TaskList
                    title="Recent tasks"
                    tasks={recent}
                    action={
                      <button
                        onClick={() => setView("All tasks")}
                        className={`text-sm ${link}`}
                      >
                        View all
                      </button>
                    }
                    {...tp}
                  />
                </div>
                <div className="space-y-6">
                  <div className={`${box} p-5`}>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="flex items-center gap-2 font-semibold text-[#262626]">
                        <Icon
                          d={navIcon["AI assistant"]}
                          className="h-4 w-4 text-[#9B2C3F]"
                        />
                        AI summary
                      </h3>
                      <button
                        onClick={makeSummary}
                        disabled={sumBusy}
                        className={`text-sm disabled:opacity-50 ${link}`}
                      >
                        {sumBusy
                          ? "Thinking..."
                          : sumText
                            ? "Refresh"
                            : "Generate"}
                      </button>
                    </div>
                    {sumText ? (
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#262626]">
                        {sumText}
                      </p>
                    ) : (
                      <p className="mt-3 text-sm text-stone-500">
                        Get a short summary of the tasks in the selected team or
                        project.
                      </p>
                    )}
                  </div>
                  <div className={`${box} p-5`}>
                    <h3 className="font-semibold text-[#262626]">
                      Overall progress
                    </h3>
                    <p className="mt-3 text-3xl font-bold text-[#262626]">
                      {completion}%
                    </p>
                    <div className="mt-3 h-2.5 rounded-full bg-stone-100">
                      <div
                        className="h-2.5 rounded-full bg-[#9B2C3F]"
                        style={{ width: `${completion}%` }}
                      />
                    </div>
                    <p className="mt-2 text-sm text-stone-500">
                      {done} of {tasks.length} tasks completed
                    </p>
                  </div>
                  <div className={`${box} p-5`}>
                    <h3 className="mb-4 font-semibold text-[#262626]">
                      Tasks by priority
                    </h3>
                    {priorities.map((p) => {
                      const n = count("priority", p);
                      return (
                        <div
                          key={p}
                          className="mb-3 flex items-center gap-3 last:mb-0"
                        >
                          <span className="w-16 text-sm">{p}</span>
                          <div className="h-2.5 flex-1 rounded-full bg-stone-100">
                            <div
                              className={`h-2.5 rounded-full ${barColor[p]}`}
                              style={{ width: `${percent(n, tasks.length)}%` }}
                            />
                          </div>
                          <span className="w-5 text-right text-sm">{n}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {view === "All tasks" && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search tasks, projects or people"
                  aria-label="Search tasks"
                  className={`${input} max-w-sm`}
                />
                <div className="flex gap-2">
                  {["All", ...priorities].map((p) => (
                    <button
                      key={p}
                      onClick={() => setPf(p)}
                      className={`rounded-full border px-4 py-1.5 text-sm font-medium ${pf === p ? "border-[#262626] bg-[#262626] text-white" : "border-[#D6D3D1] bg-white hover:bg-stone-50"}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              {tasks.length === 0 ? (
                <div className={`${box} p-10 text-center`}>
                  <p className="font-semibold text-[#262626]">No tasks yet</p>
                  <p className="mt-1 text-stone-500">
                    Create the first task for your team.
                  </p>
                  <Button onClick={openNew} className={`${btn} mt-5 h-11 px-6`}>
                    + New task
                  </Button>
                </div>
              ) : (
                <Board tasks={shown} {...tp} />
              )}
            </>
          )}

          {view === "My tasks" && (
            <>
              <p className="text-stone-500">
                {myTasks.length}{" "}
                {myTasks.length === 1 ? "task is" : "tasks are"} assigned to
                you.
              </p>
              <Board tasks={myTasks} {...tp} />
            </>
          )}

          {formOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={editingId ? "Edit task" : "Create a task"}
              onMouseDown={(e) => e.target === e.currentTarget && cancelEdit()}
              className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#262626]/60 p-4"
            >
              <form
                onSubmit={addTask}
                noValidate
                className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl md:p-8"
              >
                <h3 className="text-xl font-bold text-[#262626]">
                  {editingId ? "Edit task" : "Create a task"}
                </h3>
                <p className="mt-1 text-stone-500">
                  Add enough detail that the person assigned knows what to do
                  and how urgent it is.
                </p>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={label} htmlFor="title">
                      Task title
                    </label>
                    <input
                      id="title"
                      name="title"
                      value={form.title}
                      onChange={change}
                      className={input}
                      placeholder="For example: Build the document upload page"
                      autoFocus
                    />
                    {errors.title && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.title}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label className={label} htmlFor="description">
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={form.description}
                      onChange={change}
                      className={input}
                      rows={4}
                      placeholder="What needs to be done, and what should the finished work include?"
                    />
                    <div className="mt-1 flex justify-between text-sm">
                      <span className="text-red-600">{errors.description}</span>
                      <span className="text-stone-500">
                        {form.description.trim().length} characters
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className={label} htmlFor="priority">
                      Priority
                    </label>
                    <select
                      id="priority"
                      name="priority"
                      value={form.priority}
                      onChange={change}
                      className={input}
                    >
                      {priorities.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                    <p className="mt-1 text-sm text-stone-500">
                      {priorityHint[form.priority]}
                    </p>
                  </div>
                  <div>
                    <label className={label} htmlFor="dueDate">
                      Due date
                    </label>
                    <input
                      id="dueDate"
                      name="dueDate"
                      type="date"
                      value={form.dueDate}
                      onChange={change}
                      className={input}
                    />
                  </div>
                  <div>
                    <label className={label} htmlFor="project">
                      Project
                    </label>
                    <select
                      id="project"
                      name="project"
                      value={form.project}
                      onChange={change}
                      disabled={!!editingId}
                      className={input}
                    >
                      <option value="">Select a project</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.teamName} · {p.name}
                        </option>
                      ))}
                    </select>
                    {errors.project && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.project}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={label} htmlFor="assignee">
                      Assign to
                    </label>
                    <select
                      id="assignee"
                      name="assignee"
                      value={form.assignee}
                      onChange={change}
                      className={input}
                    >
                      <option value="">Unassigned</option>
                      {formMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-8 flex justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={cancelEdit}
                    className="h-11 px-6 text-base"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={saving}
                    className={`${btn} h-11 px-6 text-base`}
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Save changes"
                        : "Create task"}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {view === "AI assistant" && (
            <div className="max-w-3xl space-y-4">
              <p className="text-stone-500">
                Asking about{" "}
                {pjf !== "all"
                  ? "the selected project"
                  : scope !== "all"
                    ? "the selected team"
                    : isAdmin
                      ? "all teams"
                      : "all your teams"}
                . Answers come only from your tasks. Change the team or project
                at the top to narrow it down.
              </p>
              <div className="flex flex-wrap gap-2">
                {AI_PROMPTS.map((q) => (
                  <button
                    key={q}
                    onClick={() => askTasks(q)}
                    disabled={aiBusy}
                    className="rounded-full border border-[#D6D3D1] bg-white px-4 py-1.5 text-sm hover:bg-stone-50 disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
              <div
                className={`${box} flex h-[calc(100vh-24rem)] min-h-[300px] flex-col`}
              >
                <div className="flex-1 space-y-3 overflow-y-auto p-5">
                  {aiMsgs.length === 0 && (
                    <p className="py-10 text-center text-stone-500">
                      Pick a question above or type your own.
                    </p>
                  )}
                  {aiMsgs.map((m, i) => (
                    <div
                      key={i}
                      className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 ${m.role === "user" ? "bg-[#262626] text-white" : m.error ? "bg-red-50 text-red-700" : "bg-[#F4F4F2] text-[#262626]"}`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}
                  {aiBusy && (
                    <p className="text-sm text-stone-500">Thinking...</p>
                  )}
                  <div ref={aiEndRef} />
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    askTasks(aiQ);
                  }}
                  className="flex gap-3 border-t border-[#EFEDEA] p-4"
                >
                  <input
                    value={aiQ}
                    onChange={(e) => setAiQ(e.target.value)}
                    maxLength={500}
                    placeholder="Ask about your tasks"
                    aria-label="Question"
                    className={input}
                  />
                  <Button
                    type="submit"
                    disabled={aiBusy}
                    className={`${btn} h-11 px-6`}
                  >
                    Ask
                  </Button>
                </form>
              </div>
            </div>
          )}

          {view === "Chat" && (
            <div className="space-y-4">
              {teams.length === 0 ? (
                <p className="text-stone-500">Join a team to chat with it.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {teams.map((x) => (
                    <button
                      key={x.id}
                      onClick={() => {
                        setMessages([]);
                        setChatTeam(x.id);
                      }}
                      className={`rounded-full border px-4 py-1.5 text-sm font-medium ${chatTeam === x.id ? "border-[#262626] bg-[#262626] text-white" : "border-[#D6D3D1] bg-white hover:bg-stone-50"}`}
                    >
                      {x.name}
                    </button>
                  ))}
                </div>
              )}
              <div className="grid gap-6 lg:grid-cols-4">
                <div
                  className={`${box} flex h-[calc(100vh-15rem)] min-h-[360px] flex-col lg:col-span-3`}
                >
                  <div className="flex-1 space-y-3 overflow-y-auto p-5">
                    {messages.length === 0 && (
                      <p className="py-10 text-center text-stone-500">
                        No messages yet. Say hello to your team.
                      </p>
                    )}
                    {messages.map((m) => {
                      const mine = m.user === user?.id;
                      return (
                        <div
                          key={m.id}
                          className={`flex ${mine ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${mine ? "bg-[#262626] text-white" : "bg-[#F4F4F2] text-[#262626]"}`}
                          >
                            {!mine && (
                              <p className="text-xs font-semibold text-[#9B2C3F]">
                                {m.name}
                              </p>
                            )}
                            <p className="whitespace-pre-wrap break-words">
                              {m.text}
                            </p>
                            <p
                              className={`mt-1 text-right text-[11px] ${mine ? "text-stone-400" : "text-stone-500"}`}
                            >
                              {new Date(m.createdAt).toLocaleTimeString(
                                "en-IN",
                                { hour: "2-digit", minute: "2-digit" },
                              )}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={bottomRef} />
                  </div>
                  <form
                    onSubmit={sendChat}
                    className="flex gap-3 border-t border-[#EFEDEA] p-4"
                  >
                    <input
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      maxLength={1000}
                      placeholder="Write a message to your team"
                      aria-label="Message"
                      className={input}
                    />
                    <Button type="submit" className={`${btn} h-11 px-6`}>
                      Send
                    </Button>
                  </form>
                </div>
                <div className={`${box} h-fit p-5`}>
                  <h3 className="font-semibold text-[#262626]">
                    Online now ({chatOnline.length})
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {chatOnline.map((o) => (
                      <li key={o.id} className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        {o.name}
                        {o.id === user?.id && (
                          <span className="text-sm text-stone-500">(you)</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="pointer-events-none fixed bottom-6 right-6 z-50 space-y-3">
            {toasts.map((t) => (
              <div
                key={t.id}
                className="pointer-events-auto max-w-sm rounded-lg bg-[#262626] px-4 py-3 text-sm text-white shadow-xl"
              >
                {t.msg}
              </div>
            ))}
          </div>

          {view === "Projects" && (
            <>
              {isMgrAnywhere && (
                <form
                  onSubmit={createProject}
                  className={`${box} grid gap-4 p-5 md:grid-cols-4`}
                >
                  <input
                    className={input}
                    placeholder="Project name"
                    value={pj.name}
                    onChange={(e) => setPj({ ...pj, name: e.target.value })}
                    required
                  />
                  <input
                    className={input}
                    placeholder="Short description"
                    value={pj.description}
                    onChange={(e) =>
                      setPj({ ...pj, description: e.target.value })
                    }
                  />
                  <select
                    className={input}
                    value={pj.teamId}
                    onChange={(e) => setPj({ ...pj, teamId: e.target.value })}
                    required
                  >
                    <option value="">Team</option>
                    {teams
                      .filter((x) => canManage(x.id))
                      .map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.name}
                        </option>
                      ))}
                  </select>
                  <Button type="submit" className={`${btn} h-11`}>
                    Add project
                  </Button>
                </form>
              )}
              {projects.length === 0 ? (
                <div className={`${box} p-10 text-center`}>
                  <p className="font-semibold text-[#262626]">
                    No projects yet
                  </p>
                  <p className="mt-1 text-stone-500">
                    {isMgrAnywhere
                      ? "Add the first project above."
                      : "A team manager creates projects."}
                  </p>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {projects
                    .filter((x) => scope === "all" || x.team === scope)
                    .map((x) => {
                      const list = allTasks.filter((t) => t.project === x.id);
                      const doneN = list.filter(
                        (t) => t.status === "Completed",
                      ).length;
                      return (
                        <div key={x.id} className={`${box} p-5`}>
                          <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600">
                            {x.teamName}
                          </span>
                          <h3 className="mt-3 text-lg font-semibold text-[#262626]">
                            {x.name}
                          </h3>
                          {x.description && (
                            <p className="text-sm text-stone-500">
                              {x.description}
                            </p>
                          )}
                          <p className="mt-3 text-sm text-stone-500">
                            {list.length} tasks, {doneN} completed
                          </p>
                          <div className="mt-2 h-2 rounded-full bg-stone-100">
                            <div
                              className="h-2 rounded-full bg-[#9B2C3F]"
                              style={{
                                width: `${percent(doneN, list.length)}%`,
                              }}
                            />
                          </div>
                          <div className="mt-4 flex items-center justify-between text-sm font-medium">
                            <button
                              onClick={() => {
                                setScope(x.team);
                                setPjf(x.id);
                                setView("All tasks");
                              }}
                              className={link}
                            >
                              View tasks
                            </button>
                            {canManage(x.team) && (
                              <button
                                onClick={() => deleteProject(x.id)}
                                className="text-red-600 hover:underline"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </>
          )}

          {view === "Teams" && (
            <>
              {isAdmin && (
                <form
                  onSubmit={createTeam}
                  className={`${box} grid gap-4 p-5 md:grid-cols-4`}
                >
                  <input
                    className={input}
                    placeholder="Team name"
                    value={tf.name}
                    onChange={(e) => setTf({ ...tf, name: e.target.value })}
                    required
                  />
                  <input
                    className={input}
                    placeholder="Short description"
                    value={tf.description}
                    onChange={(e) =>
                      setTf({ ...tf, description: e.target.value })
                    }
                  />
                  <select
                    className={input}
                    value={tf.managerId}
                    onChange={(e) =>
                      setTf({ ...tf, managerId: e.target.value })
                    }
                  >
                    <option value="">Manager (choose later)</option>
                    {directory.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <Button type="submit" className={`${btn} h-11`}>
                    Create team
                  </Button>
                </form>
              )}
              {teams.length === 0 && (
                <div className={`${box} p-10 text-center`}>
                  <p className="font-semibold text-[#262626]">No teams yet</p>
                  <p className="mt-1 text-stone-500">
                    {isAdmin
                      ? "Create the first team above."
                      : "Ask an admin to add you to a team."}
                  </p>
                </div>
              )}
              <div className="grid gap-5 xl:grid-cols-2">
                {teams.map((x) => {
                  const mgr = canManage(x.id);
                  const addable = directory.filter(
                    (d) => !x.members.some((m) => m.id === d.id),
                  );
                  return (
                    <div key={x.id} className={`${box} p-5`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-semibold text-[#262626]">
                            {x.name}
                          </h3>
                          {x.description && (
                            <p className="text-sm text-stone-500">
                              {x.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium capitalize text-stone-600">
                            {isAdmin ? "admin" : x.myRole}
                          </span>
                          {isAdmin && (
                            <button
                              onClick={() => deleteTeam(x.id)}
                              className="text-sm font-medium text-red-600 hover:underline"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                      <ul className="mt-4 divide-y divide-[#EFEDEA]">
                        {x.members.map((m) => (
                          <li
                            key={m.id}
                            className="flex items-center gap-3 py-3"
                          >
                            <Avatar name={m.name} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium text-[#262626]">
                                {m.name}
                                {m.id === user?.id && (
                                  <span className="ml-2 text-sm text-stone-500">
                                    (you)
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-sm text-stone-500">
                                {m.email}
                              </p>
                            </div>
                            {isAdmin ? (
                              <select
                                value={m.role}
                                onChange={(e) =>
                                  setMemberRole(x.id, m.id, e.target.value)
                                }
                                className="rounded-lg border border-[#D6D3D1] bg-white px-2 py-1.5 text-sm"
                              >
                                <option value="member">Member</option>
                                <option value="manager">Manager</option>
                              </select>
                            ) : (
                              <span className="text-sm capitalize text-stone-500">
                                {m.role}
                              </span>
                            )}
                            {mgr && (isAdmin || m.role !== "manager") && (
                              <button
                                onClick={() => removeFromTeam(x.id, m.id)}
                                className="text-sm font-medium text-red-600 hover:underline"
                              >
                                Remove
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                      {mgr && (
                        <div className="mt-4 flex gap-3">
                          <select
                            value={addSel[x.id] || ""}
                            onChange={(e) =>
                              setAddSel({ ...addSel, [x.id]: e.target.value })
                            }
                            className={input}
                          >
                            <option value="">Add a person</option>
                            {addable.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name} · {d.email}
                              </option>
                            ))}
                          </select>
                          <Button
                            onClick={() => addToTeam(x.id)}
                            className={`${btn} h-11 px-5`}
                          >
                            Add
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {view === "Documents" && (
            <div className="max-w-3xl space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="doc-project"
                  className="font-medium text-[#262626]"
                >
                  Upload to
                </label>
                <select
                  id="doc-project"
                  value={docProject}
                  onChange={(e) => setDocProject(e.target.value)}
                  className={`${input} max-w-xs`}
                >
                  {projects.length === 0 && (
                    <option value="">No projects yet</option>
                  )}
                  {projects.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.teamName} · {x.name}
                    </option>
                  ))}
                </select>
              </div>
              <label
                htmlFor="file-input"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addFiles(e.dataTransfer.files);
                }}
                className={`${box} flex cursor-pointer flex-col items-center border-dashed px-6 py-10 text-center hover:bg-stone-50`}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9B2C3F]/10 text-[#9B2C3F]">
                  <Icon d="M12 16V4M7 9l5-5 5 5M4 20h16" />
                </span>
                <p className="mt-4 font-semibold text-[#262626]">
                  Drop files here or click to browse
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  PDF, Word, Excel and images up to 10 MB
                </p>
                <input
                  id="file-input"
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>

              {uploads.length > 0 && (
                <ul className={`${box} divide-y divide-[#EFEDEA]`}>
                  {uploads.map((u) => (
                    <li key={u.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                      {u.status === "uploading" && (
                        <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#9B2C3F] border-t-transparent" />
                      )}
                      {u.status === "done" && <span className="shrink-0 font-bold text-green-600">✓</span>}
                      {u.status === "error" && <span className="shrink-0 font-bold text-red-600">✕</span>}
                      <span className="min-w-0 flex-1 truncate text-[#262626]">{u.name}</span>
                      <span
                        className={
                          u.status === "uploading" ? "text-stone-500"
                          : u.status === "done" ? "text-green-600"
                          : "text-red-600"
                        }
                      >
                        {u.status === "uploading" ? "Uploading..." : u.status === "done" ? "Uploaded" : `Upload failed: ${u.msg}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {askDoc && (
                <div
                  className={`${box} flex h-[calc(100vh-11rem)] min-h-[420px] flex-col`}
                >
                  <div className="flex items-start justify-between gap-3 border-b border-[#EFEDEA] p-4">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#262626]">
                        Ask AI about this document
                      </h3>
                      <p className="truncate text-sm text-stone-500">
                        {askDoc.name}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setAskDoc(null);
                        setDocMsgs([]);
                        setDocQ("");
                      }}
                      className="text-sm font-medium text-stone-500 hover:underline"
                    >
                      Close
                    </button>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto p-5">
                    {docMsgs.length === 0 && (
                      <p className="py-10 text-center text-stone-500">
                        Ask anything about this file, for example “Summarize
                        this document”.
                      </p>
                    )}
                    {docMsgs.map((m, i) => (
                      <div
                        key={i}
                        className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 ${m.role === "user" ? "bg-[#262626] text-white" : m.error ? "bg-red-50 text-red-700" : "bg-[#F4F4F2] text-[#262626]"}`}
                        >
                          {m.text}
                        </div>
                      </div>
                    ))}
                    {docBusy && (
                      <p className="text-sm text-stone-500">Reading...</p>
                    )}
                    <div ref={docEndRef} />
                  </div>

                  <form
                    onSubmit={askDocument}
                    className="flex gap-3 border-t border-[#EFEDEA] p-4"
                  >
                    <input
                      value={docQ}
                      onChange={(e) => setDocQ(e.target.value)}
                      maxLength={500}
                      placeholder="Ask a question about this file"
                      aria-label="Question about the document"
                      className={input}
                    />
                    <Button
                      type="submit"
                      disabled={docBusy}
                      className={`${btn} h-11 px-6`}
                    >
                      {docBusy ? "Reading..." : "Ask"}
                    </Button>
                  </form>
                </div>
              )}

              <div className={box}>
                <h3 className="border-b border-[#EFEDEA] p-4 font-semibold text-[#262626]">
                  Project documents ({shownFiles.length})
                </h3>
                {shownFiles.length === 0 ? (
                  <p className="p-6 text-stone-500">
                    No documents yet. Upload your first file above.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#EFEDEA]">
                    {shownFiles.map((f) => (
                      <li key={f.id} className="flex items-center gap-4 p-4">
                        {f.type?.startsWith("image/") ? (
                          <img
                            src={f.url}
                            alt={f.name}
                            className="h-12 w-12 rounded object-cover"
                          />
                        ) : (
                          <span className="flex h-12 w-12 items-center justify-center rounded bg-stone-100 text-stone-500">
                            <Icon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-[#262626]">
                            {f.name}
                          </p>
                          <p className="text-sm text-stone-500">
                            {f.projectName} · {fileKind(f.type)} ·{" "}
                            {fileSize(f.size)}
                            {f.uploadedByName && ` · ${f.uploadedByName}`}
                            {f.createdAt && ` · ${formatDate(f.createdAt)}`}
                          </p>
                        </div>
                        <a
                          href={f.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-medium text-[#262626] hover:underline"
                        >
                          Open
                        </a>
                        {(f.type === "application/pdf" ||
                          f.type?.startsWith("image/") ||
                          f.type?.includes("wordprocessingml") ||
                          f.type?.includes("spreadsheetml")) && (
                          <button
                            onClick={() => {
                              setAskDoc(f);
                              setDocMsgs([]);
                              setDocQ("");
                            }}
                            className="text-sm font-medium text-[#9B2C3F] hover:underline"
                          >
                            Ask AI
                          </button>
                        )}
                        {canDeleteDoc(f) && (
                          <button
                            onClick={() => removeFile(f.id)}
                            className="text-sm font-medium text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {view === "Users" && isAdmin && (
            <div className={`${box} overflow-x-auto`}>
              <h3 className="border-b border-[#E0DEDA] p-4 font-semibold text-[#262626]">
                Registered users ({users.length})
              </h3>
              <p className="border-b border-[#E0DEDA] p-4 text-sm text-stone-500">
                Everyone who registers starts as an employee. Admins control the
                whole company. Team roles are set on the Teams page. The user is
                logged out and gets the new role on next login.
              </p>
              <table className="w-full min-w-[640px] text-left">
                <thead className="text-stone-500">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="pr-3">Email</th>
                    <th className="pr-3">Role</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const me = u.id === user?.id;
                    return (
                      <tr key={u.id} className="border-t border-[#E0DEDA]">
                        <td className="p-4 font-medium text-[#262626]">
                          {u.name}
                          {me && (
                            <span className="ml-2 text-sm text-stone-500">
                              (you)
                            </span>
                          )}
                        </td>
                        <td className="py-4 pr-3">{u.email}</td>
                        <td className="py-4 pr-3">
                          {me ? (
                            <span className="capitalize">{u.role}</span>
                          ) : (
                            <select
                              value={u.role}
                              onChange={(e) => changeRole(u.id, e.target.value)}
                              className="rounded border border-[#E0DEDA] px-2 py-1"
                            >
                              <option value="user">Employee</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}
                        </td>
                        <td className="py-4 pr-4 text-right">
                          {!me && (
                            <button
                              onClick={() => deleteUser(u.id)}
                              className="text-sm font-medium text-red-600 hover:underline"
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {view === "Activity" && (
            <div className={`${box} divide-y divide-[#E0DEDA]`}>
              {tasks.length === 0 && (
                <p className="p-6 text-stone-500">No activity yet.</p>
              )}
              {tasks.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-4"
                >
                  <p>
                    <span className="font-medium text-[#262626]">
                      {t.title}
                    </span>{" "}
                    is {t.status.toLowerCase()} ({t.projectName})
                  </p>
                  <span className="text-sm text-stone-500">
                    {t.updatedAt
                      ? new Date(t.updatedAt).toLocaleString("en-IN")
                      : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

/* ---------- App ---------- */

const loadUser = () => {
  try {
    return JSON.parse(localStorage.getItem("pw_user"));
  } catch {
    return null;
  }
};

export default function App() {
  const [user, setUser] = useState(loadUser);
  const [page, setPage] = useState(() =>
    loadUser() ? "dashboard" : "landing",
  );
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);

  const clearLocal = () => {
    accessToken = null;
    localStorage.removeItem("pw_user");
    setUser(null);
    setPage("landing");
  };

  const login = ({ token, user }) => {
    accessToken = token;
    localStorage.setItem("pw_user", JSON.stringify(user));
    setUser(user);
    setPage("dashboard");
  };

  const logout = async () => {
    await authFetch("/auth/logout", { method: "POST" }).catch(() => {});
    clearLocal();
  };

  useEffect(() => {
    (async () => {
      if (user) {
        const d = await refreshAccess();
        if (d) {
          localStorage.setItem("pw_user", JSON.stringify(d.user));
          setUser(d.user);
        } else clearLocal();
      }
      setReady(true);
    })();
    window.addEventListener("pw-logout", clearLocal);
    return () => window.removeEventListener("pw-logout", clearLocal);
  }, []);

  const navigate = (p) => {
    setNotice("");
    setPage(p);
  };

  if (!ready) return null;

  let view = <LandingPage navigate={navigate} />;
  if (page === "login")
    view = <LoginPage navigate={navigate} onLogin={login} notice={notice} />;
  if (page === "register")
    view = (
      <RegisterPage
        navigate={navigate}
        onRegistered={() => {
          setPage("login");
          setNotice("Account created. Login to continue.");
        }}
      />
    );
  if (page === "dashboard")
    view = user ? (
      <Dashboard user={user} onLogout={logout} />
    ) : (
      <LoginPage navigate={navigate} onLogin={login} />
    );

  return (
    <>
      <FontStyle />
      {view}
    </>
  );
}
