import { useState, useEffect } from "react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";

const API = "http://localhost:5000/api";

const btn = "bg-[#262626] text-white hover:bg-[#404040]";
const btnLg = `${btn} h-12 px-7 text-base`;
const link = "font-medium text-[#9B2C3F] hover:underline";

const features = [
  [
    "Task management",
    "Create, assign and track tasks in one shared workspace.",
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
          <span className="text-2xl font-bold text-[#262626]">PulseWorks</span>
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
              One workspace for your team's tasks and documents.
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
  return (
    <div className={`space-y-2 ${className}`}>
      <Label htmlFor={id} className="text-base text-[#262626]">
        {label}
      </Label>
      <Input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        className="h-12 text-base"
      />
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

async function postJson(path, body) {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method: "POST",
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
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (f.password.length < 6)
      return setError("Password must be at least 6 characters.");
    if (f.password !== f.confirm) return setError("Passwords do not match.");
    setLoading(true);
    try {
      await postJson("/auth/register", {
        name: f.name,
        email: f.email,
        password: f.password,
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
  "My tasks",
  "Projects",
  "Team members",
  "Documents",
  "Activity",
];
const priorities = ["High", "Medium", "Low"];
const statuses = ["Pending", "In progress", "Completed"];
const projects = [
  "PulseWorks Core",
  "Documentation",
  "Database",
  "Authentication",
];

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
  project: projects[0],
  owner: "Unassigned",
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

const box = "rounded border border-[#E0DEDA] bg-white";
const input = "w-full rounded border border-[#E0DEDA] px-3 py-2.5";
const label = "mb-1.5 block font-medium text-[#262626]";

function TaskTable({ tasks, onStatus, onDelete, onEdit, title }) {
  return (
    <div className={`${box} overflow-x-auto`}>
      <h3 className="border-b border-[#E0DEDA] p-4 font-semibold text-[#262626]">
        {title}
      </h3>
      {tasks.length === 0 ? (
        <p className="p-6 text-stone-500">
          No tasks here yet. Create one from the Dashboard.
        </p>
      ) : (
        <table className="w-full min-w-[900px] text-left">
          <thead className="text-stone-500">
            <tr>
              <th className="p-4 whitespace-nowrap">Task</th>
              <th className="pr-3 whitespace-nowrap">Project</th>
              <th className="pr-3 whitespace-nowrap">Assigned to</th>
              <th className="pr-3 whitespace-nowrap">Due</th>
              <th className="pr-3 whitespace-nowrap">Priority</th>
              <th className="pr-3 whitespace-nowrap">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id} className="border-t border-[#E0DEDA] align-top">
                <td className="max-w-xs p-4">
                  <p className="font-medium text-[#262626]">{t.title}</p>
                  <p className="mt-1 text-sm text-stone-500">{t.description}</p>
                </td>
                <td className="py-4 pr-3">{t.project}</td>
                <td className="py-4 pr-3">{t.owner}</td>
                <td className="whitespace-nowrap py-4 pr-3">
                  {formatDate(t.dueDate)}
                </td>
                <td className="py-4 pr-3">
                  <span
                    className={`rounded px-2 py-1 text-sm font-medium ${chipColor[t.priority]}`}
                  >
                    {t.priority}
                  </span>
                </td>
                <td className="py-4 pr-3">
                  <select
                    value={t.status}
                    onChange={(e) => onStatus(t.id, e.target.value)}
                    className="rounded border border-[#E0DEDA] px-2 py-1"
                  >
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="whitespace-nowrap py-4 pr-4">
                  <button
                    onClick={() => onEdit(t)}
                    className="mr-3 text-sm font-medium text-[#262626] hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(t.id)}
                    className="text-sm font-medium text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const fileSize = (b) =>
  b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
const fileKind = (t = "") =>
  t.startsWith("image/") ? "Image"
  : t.includes("pdf") ? "PDF"
  : t.includes("word") ? "Word document"
  : t.includes("sheet") || t.includes("excel") ? "Spreadsheet"
  : "File";

function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [view, setView] = useState("Dashboard");
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [team, setTeam] = useState([]);
  const [mf, setMf] = useState({ name: "", email: "", role: "Member" });
  const people = ["Unassigned", user?.name, ...team.map((m) => m.name)].filter(
    Boolean,
  );

  useEffect(() => {
    fetch(`${API}/tasks`)
      .then((r) => r.json())
      .then((data) => setTasks(Array.isArray(data) ? data : []))
      .catch(() =>
        setApiError("Cannot reach the server. Start the backend on port 5000."),
      )
      .finally(() => setLoading(false));
    fetch(`${API}/members`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setTeam(d))
      .catch(() => {});
      fetch(`${API}/documents`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setFiles(d))
      .catch(() => {});
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const startEdit = (t) => {
    setForm({
      title: t.title,
      description: t.description,
      priority: t.priority,
      project: t.project,
      owner: t.owner,
      dueDate: t.dueDate ? String(t.dueDate).slice(0, 10) : "",
    });
    setEditingId(t.id);
    setErrors({});
    setView("Dashboard");
    setTimeout(
      () =>
        document
          .getElementById("task-form")
          ?.scrollIntoView({ behavior: "smooth" }),
      50,
    );
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
  };

  const addTask = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.title.trim()) found.title = "Enter a task title.";
    if (form.description.trim().length < 20)
      found.description = "Describe the task in at least 20 characters.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      const url = editingId ? `${API}/tasks/${editingId}` : `${API}/tasks`;
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
        }),
      });
      if (!res.ok) throw new Error();
      const saved = await res.json();
      setTasks(
        editingId
          ? tasks.map((t) => (t.id === editingId ? saved : t))
          : [saved, ...tasks],
      );
      setForm(emptyForm);
      setEditingId(null);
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
      const res = await fetch(`${API}/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setTasks(tasks.map((t) => (t.id === id ? updated : t)));
    } catch {
      setApiError("Could not update the task.");
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      const res = await fetch(`${API}/tasks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setTasks(tasks.filter((t) => t.id !== id));
      if (editingId === id) cancelEdit();
    } catch {
      setApiError("Could not delete the task.");
    }
  };

  const addMember = async (e) => {
    e.preventDefault();
    if (!mf.name.trim()) return;
    try {
      const res = await fetch(`${API}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mf),
      });
      if (!res.ok) throw new Error();
      setTeam([...team, await res.json()]);
      setMf({ name: "", email: "", role: "Member" });
    } catch {
      setApiError("Could not add the member.");
    }
  };

  const deleteMember = async (id) => {
    if (!window.confirm("Remove this member?")) return;
    try {
      const res = await fetch(`${API}/members/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setTeam(team.filter((m) => m.id !== id));
    } catch {
      setApiError("Could not remove the member.");
    }
  };

  const addFiles = async (list) => {
  for (const f of Array.from(list)) {
    if (f.size > 10 * 1024 * 1024) {
      setApiError(`${f.name} is larger than 10 MB.`);
      continue;
    }
    const fd = new FormData();
    fd.append("file", f);
    fd.append("uploadedBy", user?.id || user?._id || "");
    fd.append("uploadedByName", user?.name || "");
    try {
      const res = await fetch(`${API}/documents`, { method: "POST", body: fd });
      if (!res.ok) throw new Error();
      const doc = await res.json();
      setFiles((prev) => [doc, ...prev]);
    } catch {
      setApiError(`Could not upload ${f.name}.`);
    }
  }
};

const removeFile = async (id) => {
  if (!window.confirm("Delete this document?")) return;
  try {
    const res = await fetch(`${API}/documents/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error();
    setFiles((prev) => prev.filter((x) => x.id !== id));
  } catch {
    setApiError("Could not delete the document.");
  }
};

  const count = (key, value) => tasks.filter((t) => t[key] === value).length;
  const recent = tasks.slice(0, 6);
  const percent = (n, total) => (total ? Math.round((n / total) * 100) : 0);

  const statCards = [
    ["Total tasks", tasks.length],
    ["Pending", count("status", "Pending")],
    ["In progress", count("status", "In progress")],
    ["Completed", count("status", "Completed")],
  ];

  return (
    <div className="min-h-screen bg-[#F4F4F2] text-base text-[#52525B]">
      <header className="flex items-center justify-between border-b border-[#E0DEDA] bg-white px-6 py-4">
        <h1 className="text-xl font-bold text-[#262626]">PulseWorks</h1>
        <div className="flex items-center gap-4">
          <span>{user?.name || "Admin"}</span>
          <button
            onClick={onLogout}
            className="rounded border border-[#E0DEDA] px-3 py-1.5 text-sm font-medium text-[#262626] hover:bg-[#F4F4F2]"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex">
        <aside className="hidden min-h-screen w-56 border-r border-[#E0DEDA] bg-white py-4 md:block">
          {nav.map((item) => (
            <button
              key={item}
              onClick={() => setView(item)}
              className={`block w-full px-6 py-2.5 text-left hover:bg-[#F4F4F2] ${view === item ? "border-l-4 border-[#9B2C3F] bg-[#F4F4F2] font-semibold text-[#262626]" : ""}`}
            >
              {item}
            </button>
          ))}
        </aside>

        <main className="min-w-0 flex-1 space-y-5 p-6">
          <div className="flex gap-2 overflow-x-auto md:hidden">
            {nav.map((item) => (
              <button
                key={item}
                onClick={() => setView(item)}
                className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${view === item ? "border-[#262626] bg-[#262626] text-white" : "border-[#E0DEDA] bg-white"}`}
              >
                {item}
              </button>
            ))}
          </div>

          <h2 className="text-2xl font-bold text-[#262626]">{view}</h2>
          {apiError && <ErrorBox message={apiError} />}
          {loading && <p>Loading tasks...</p>}

          {view === "Dashboard" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map(([name, n]) => (
                  <div key={name} className={`${box} p-5`}>
                    <p className="text-sm text-stone-500">{name}</p>
                    <p className="mt-1 text-3xl font-bold text-[#262626]">
                      {n}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-5 xl:grid-cols-3">
                <div className="xl:col-span-2">
                  <TaskTable
                    title="Recent tasks"
                    tasks={recent}
                    onStatus={changeStatus}
                    onDelete={deleteTask}
                    onEdit={startEdit}
                  />
                </div>
                <div className={`${box} p-4`}>
                  <h3 className="mb-4 font-semibold text-[#262626]">
                    Tasks by priority
                  </h3>
                  {priorities.map((p) => {
                    const n = count("priority", p);
                    return (
                      <div key={p} className="mb-4 flex items-center gap-3">
                        <span className="w-16">{p}</span>
                        <div className="h-3 flex-1 rounded bg-stone-100">
                          <div
                            className={`h-3 rounded ${barColor[p]}`}
                            style={{ width: `${percent(n, tasks.length)}%` }}
                          />
                        </div>
                        <span className="w-5 text-right">{n}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <form
                id="task-form"
                onSubmit={addTask}
                className={`${box} max-w-3xl p-6`}
                noValidate
              >
                <h3 className="text-lg font-semibold text-[#262626]">
                  {editingId ? "Edit task" : "Create a task"}
                </h3>
                <p className="mt-1 text-stone-500">
                  Add enough detail that the person assigned knows what to do
                  and how urgent it is.
                </p>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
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
                      className={input}
                    >
                      {projects.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={label} htmlFor="owner">
                      Assign to
                    </label>
                    <select
                      id="owner"
                      name="owner"
                      value={form.owner}
                      onChange={change}
                      className={input}
                    >
                      {people.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex gap-3">
                  <Button
                    type="submit"
                    disabled={saving}
                    className={`${btn} h-11 px-6 text-base`}
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update task"
                        : "Create task"}
                  </Button>
                  {editingId && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={cancelEdit}
                      className="h-11 px-6 text-base"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </>
          )}

          {view === "My tasks" && (
            <TaskTable
              title={`Tasks assigned to you (${tasks.filter((t) => t.owner === user?.name).length})`}
              tasks={tasks.filter((t) => t.owner === user?.name)}
              onStatus={changeStatus}
              onDelete={deleteTask}
              onEdit={startEdit}
            />
          )}

          {view === "Projects" && (
            <div className="grid gap-5 md:grid-cols-2">
              {projects.map((p) => {
                const list = tasks.filter((t) => t.project === p);
                const done = list.filter(
                  (t) => t.status === "Completed",
                ).length;
                return (
                  <div key={p} className={`${box} p-5`}>
                    <h3 className="text-lg font-semibold text-[#262626]">
                      {p}
                    </h3>
                    <p className="mt-1 text-sm text-stone-500">
                      {list.length} tasks, {done} completed
                    </p>
                    <div className="mt-4 h-2 rounded bg-stone-100">
                      <div
                        className="h-2 rounded bg-[#9B2C3F]"
                        style={{ width: `${percent(done, list.length)}%` }}
                      />
                    </div>
                    <ul className="mt-4 space-y-1 text-sm">
                      {list.slice(0, 4).map((t) => (
                        <li key={t.id}>{t.title}</li>
                      ))}
                      {list.length === 0 && (
                        <li className="text-stone-500">
                          No tasks in this project yet.
                        </li>
                      )}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          {view === "Team members" && (
            <>
              <form
                onSubmit={addMember}
                className={`${box} grid max-w-3xl gap-4 p-5 sm:grid-cols-4`}
              >
                <input
                  className={input}
                  placeholder="Name"
                  value={mf.name}
                  onChange={(e) => setMf({ ...mf, name: e.target.value })}
                />
                <input
                  className={input}
                  placeholder="Email"
                  type="email"
                  value={mf.email}
                  onChange={(e) => setMf({ ...mf, email: e.target.value })}
                />
                <select
                  className={input}
                  value={mf.role}
                  onChange={(e) => setMf({ ...mf, role: e.target.value })}
                >
                  <option>Member</option>
                  <option>Manager</option>
                  <option>Admin</option>
                </select>
                <Button type="submit" className={`${btn} h-11`}>
                  Add member
                </Button>
              </form>
              <div className="grid gap-5 md:grid-cols-3">
                {team.length === 0 && (
                  <p className="text-stone-500">
                    No team members yet. Add the first one above.
                  </p>
                )}
                {team.map((m) => {
                  const list = tasks.filter((t) => t.owner === m.name);
                  return (
                    <div key={m.id} className={`${box} p-5`}>
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#262626] text-lg font-bold text-white">
                        {m.name[0]}
                      </span>
                      <h3 className="mt-3 text-lg font-semibold text-[#262626]">
                        {m.name}
                      </h3>
                      <p className="text-sm text-stone-500">
                        {m.role}
                        {m.email && ` · ${m.email}`}
                      </p>
                      <p className="mt-1 text-sm">
                        {list.length} tasks,{" "}
                        {list.filter((t) => t.status === "Completed").length}{" "}
                        completed
                      </p>
                      <button
                        onClick={() => deleteMember(m.id)}
                        className="mt-3 text-sm font-medium text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {view === "Documents" && (
  <div className="max-w-3xl space-y-5">
    <label
      htmlFor="file-input"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
      className={`${box} flex cursor-pointer flex-col items-center border-dashed px-6 py-10 text-center hover:bg-stone-50`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9B2C3F]/10 text-[#9B2C3F]">
        <Icon d="M12 16V4M7 9l5-5 5 5M4 20h16" />
      </span>
      <p className="mt-4 font-semibold text-[#262626]">Drop files here or click to browse</p>
      <p className="mt-1 text-sm text-stone-500">PDF, Word, Excel and images up to 10 MB</p>
      <input
        id="file-input"
        type="file"
        multiple
        className="hidden"
        onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
      />
    </label>

    <div className={box}>
      <h3 className="border-b border-[#E0DEDA] p-4 font-semibold text-[#262626]">
        Project documents ({files.length})
      </h3>
      {files.length === 0 ? (
        <p className="p-6 text-stone-500">No documents yet. Upload your first file above.</p>
      ) : (
        <ul className="divide-y divide-[#E0DEDA]">
          {files.map((f, i) => (
            <li key={f.id || i} className="flex items-center gap-4 p-4">
              {f.type?.startsWith("image/") ? (
                <img src={f.url} alt={f.name} className="h-12 w-12 rounded object-cover" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded bg-stone-100 text-stone-500">
                  <Icon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-[#262626]">{f.name}</p>
                <p className="text-sm text-stone-500">
                  {fileKind(f.type)} · {fileSize(f.size)}
                  {f.createdAt && ` · ${formatDate(f.createdAt)}`}
                </p>
              </div>
              <a href={f.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-[#262626] hover:underline">
                Open
              </a>
              <button
                onClick={() => removeFile(f.id)}
                className="text-sm font-medium text-red-600 hover:underline"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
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
                    is {t.status.toLowerCase()} ({t.project})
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

  const login = ({ token, user }) => {
    localStorage.setItem("pw_token", token);
    localStorage.setItem("pw_user", JSON.stringify(user));
    setUser(user);
    setPage("dashboard");
  };

  const logout = () => {
    localStorage.removeItem("pw_token");
    localStorage.removeItem("pw_user");
    setUser(null);
    setPage("landing");
  };

  const navigate = (p) => {
    setNotice("");
    setPage(p);
  };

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