import { useState } from "react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";

const btn = "bg-[#12263F] text-white hover:bg-[#1C3A5E]";
const btnLg = `${btn} h-12 px-7 text-base`;
const link = "font-medium text-[#0E6B6B] hover:underline";

const features = [
  ["Task management", "Create, assign and track tasks in one shared workspace."],
  ["AI task summaries", "Get short summaries of tasks and project updates."],
  ["Document assistant", "Upload a document and ask questions about it."],
  ["Dashboard", "See task progress, priorities and team activity at a glance."],
  ["Team collaboration", "Chat with your team and get notified of changes."],
  ["Access control", "Manage users and permissions for your organization."],
];

function HeroIllustration() {
  return (
    <svg viewBox="0 0 560 440" className="w-full" role="img" aria-label="Workspace dashboard illustration">
      <rect width="560" height="440" rx="20" fill="#F3F5F8" />
      <rect x="40" y="50" width="420" height="320" rx="12" fill="#fff" stroke="#D9DEE5" />
      <rect x="40" y="50" width="420" height="40" rx="12" fill="#12263F" />
      <rect x="40" y="78" width="420" height="12" fill="#12263F" />
      <circle cx="62" cy="70" r="5" fill="#8FA3BA" />
      <circle cx="80" cy="70" r="5" fill="#8FA3BA" />
      <circle cx="98" cy="70" r="5" fill="#8FA3BA" />
      <rect x="40" y="90" width="90" height="280" fill="#F3F5F8" />
      <rect x="54" y="108" width="62" height="10" rx="5" fill="#0E6B6B" />
      <rect x="54" y="132" width="50" height="8" rx="4" fill="#C5CEDA" />
      <rect x="54" y="152" width="58" height="8" rx="4" fill="#C5CEDA" />
      <rect x="54" y="172" width="44" height="8" rx="4" fill="#C5CEDA" />
      <rect x="150" y="108" width="140" height="70" rx="8" fill="#fff" stroke="#D9DEE5" />
      <rect x="164" y="124" width="60" height="8" rx="4" fill="#C5CEDA" />
      <rect x="164" y="144" width="40" height="20" rx="4" fill="#12263F" />
      <rect x="306" y="108" width="140" height="70" rx="8" fill="#fff" stroke="#D9DEE5" />
      <rect x="320" y="124" width="60" height="8" rx="4" fill="#C5CEDA" />
      <rect x="320" y="144" width="40" height="20" rx="4" fill="#0E6B6B" />
      <rect x="150" y="196" width="296" height="160" rx="8" fill="#fff" stroke="#D9DEE5" />
      <rect x="170" y="300" width="28" height="36" rx="3" fill="#C5CEDA" />
      <rect x="214" y="270" width="28" height="66" rx="3" fill="#8FA3BA" />
      <rect x="258" y="284" width="28" height="52" rx="3" fill="#0E6B6B" />
      <rect x="302" y="240" width="28" height="96" rx="3" fill="#12263F" />
      <rect x="346" y="256" width="28" height="80" rx="3" fill="#8FA3BA" />
      <rect x="390" y="224" width="28" height="112" rx="3" fill="#0E6B6B" />
      <rect x="340" y="320" width="190" height="90" rx="12" fill="#fff" stroke="#D9DEE5" />
      <circle cx="368" cy="348" r="14" fill="#0E6B6B" />
      <path d="M361 348l5 5 9-10" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="392" y="338" width="110" height="8" rx="4" fill="#12263F" />
      <rect x="392" y="356" width="80" height="8" rx="4" fill="#C5CEDA" />
      <rect x="356" y="380" width="146" height="8" rx="4" fill="#C5CEDA" />
    </svg>
  );
}

function DocumentIllustration() {
  return (
    <svg viewBox="0 0 520 360" className="w-full" role="img" aria-label="Document question and answer illustration">
      <rect width="520" height="360" rx="20" fill="#F3F5F8" />
      <rect x="50" y="40" width="210" height="280" rx="10" fill="#fff" stroke="#D9DEE5" />
      <rect x="72" y="66" width="110" height="12" rx="6" fill="#12263F" />
      {[100, 122, 144, 166, 188, 210, 232].map((y, i) => (
        <rect key={y} x="72" y={y} width={i % 3 === 2 ? 100 : 166} height="8" rx="4" fill="#D9DEE5" />
      ))}
      <rect x="72" y="254" width="166" height="26" rx="4" fill="#0E6B6B" opacity="0.15" />
      <rect x="72" y="262" width="130" height="8" rx="4" fill="#0E6B6B" />
      <rect x="240" y="70" width="230" height="64" rx="12" fill="#12263F" />
      <rect x="258" y="90" width="170" height="8" rx="4" fill="#8FA3BA" />
      <rect x="258" y="108" width="120" height="8" rx="4" fill="#8FA3BA" />
      <rect x="290" y="160" width="190" height="96" rx="12" fill="#fff" stroke="#D9DEE5" />
      <rect x="308" y="180" width="150" height="8" rx="4" fill="#C5CEDA" />
      <rect x="308" y="198" width="154" height="8" rx="4" fill="#C5CEDA" />
      <rect x="308" y="216" width="100" height="8" rx="4" fill="#C5CEDA" />
      <rect x="308" y="234" width="60" height="8" rx="4" fill="#0E6B6B" />
    </svg>
  );
}

function TeamIllustration() {
  const people = [[110, 110, "#12263F"], [260, 80, "#0E6B6B"], [410, 120, "#8FA3BA"], [190, 250, "#0E6B6B"], [340, 260, "#12263F"]];
  return (
    <svg viewBox="0 0 520 360" className="w-full" role="img" aria-label="Team collaboration illustration">
      <rect width="520" height="360" rx="20" fill="#F3F5F8" />
      {people.slice(1).map(([x, y], i) => (
        <line key={i} x1="260" y1="170" x2={x} y2={y} stroke="#C5CEDA" strokeWidth="2" strokeDasharray="5 5" />
      ))}
      <line x1="260" y1="170" x2="110" y2="110" stroke="#C5CEDA" strokeWidth="2" strokeDasharray="5 5" />
      <circle cx="260" cy="170" r="46" fill="#fff" stroke="#D9DEE5" strokeWidth="2" />
      <rect x="238" y="152" width="44" height="30" rx="6" fill="#12263F" />
      <path d="M250 182l-4 12 14-12z" fill="#12263F" />
      <rect x="246" y="161" width="28" height="4" rx="2" fill="#8FA3BA" />
      <rect x="246" y="170" width="18" height="4" rx="2" fill="#8FA3BA" />
      {people.map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="32" fill={c} />
          <circle cx={x} cy={y - 8} r="10" fill="#fff" opacity="0.9" />
          <path d={`M${x - 18} ${y + 22}a18 14 0 0 1 36 0z`} fill="#fff" opacity="0.9" />
        </g>
      ))}
    </svg>
  );
}

function Showcase({ title, text, children, flip }) {
  return (
    <div className={`grid items-center gap-12 lg:grid-cols-2 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
      <div>
        <h3 className="text-2xl font-bold text-[#12263F] md:text-3xl">{title}</h3>
        <p className="mt-4 max-w-lg text-lg leading-7">{text}</p>
      </div>
      {children}
    </div>
  );
}

function LandingPage({ navigate }) {
  return (
    <div className="min-h-screen bg-white text-base text-[#4A5A6E]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10">
        <span className="text-2xl font-bold text-[#12263F]">PulseWorks</span>
        <div className="flex items-center gap-3">
          <Button variant="ghost" className="text-base text-[#12263F]" onClick={() => navigate("login")}>Login</Button>
          <Button className={`${btn} text-base`} onClick={() => navigate("register")}>Register</Button>
        </div>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-16 md:px-10 lg:grid-cols-2 lg:py-24">
        <div>
          <h1 className="text-4xl font-bold leading-[1.15] text-[#12263F] md:text-5xl">
            One workspace for your team's tasks and documents.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-7">
            PulseWorks brings tasks, projects and team chat together, with an AI assistant that
            summarizes work and answers questions about your files.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Button className={btnLg} onClick={() => navigate("register")}>Create an account</Button>
            <Button
              variant="outline"
              className="h-12 border-[#12263F] px-7 text-base text-[#12263F]"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            >
              See features
            </Button>
          </div>
        </div>
        <HeroIllustration />
      </section>

      <section id="features" className="bg-[#F3F5F8] px-6 py-20 md:px-10">
        <div className="mx-auto max-w-7xl">
          <h2 className="max-w-2xl text-3xl font-bold text-[#12263F] md:text-4xl">Everything your team needs to stay on track</h2>
          <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([title, text]) => (
              <div key={title} className="border-t-2 border-[#0E6B6B] pt-5">
                <h3 className="text-xl font-semibold text-[#12263F]">{title}</h3>
                <p className="mt-2 text-base leading-7">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-24 px-6 py-24 md:px-10">
        <Showcase
          title="Ask questions about your documents"
          text="Upload a project document and ask the AI assistant what it says. Find answers in seconds instead of reading every page."
        >
          <DocumentIllustration />
        </Showcase>
        <Showcase
          flip
          title="Keep your whole team in sync"
          text="Assign work, chat with teammates and get notified when something changes, so nothing gets lost."
        >
          <TeamIllustration />
        </Showcase>
      </section>

      <section className="bg-[#12263F] px-6 py-16 text-center text-white">
        <h2 className="text-3xl font-bold md:text-4xl">Ready to organize your work?</h2>
        <Button className="mt-8 h-12 bg-white px-7 text-base text-[#12263F] hover:bg-slate-100" onClick={() => navigate("login")}>
          Login to your workspace
        </Button>
      </section>

      <footer className="px-6 py-6 text-center text-base">© 2026 PulseWorks. All rights reserved.</footer>
    </div>
  );
}

function Field({ id, label, type = "text", placeholder }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-base text-[#12263F]">{label}</Label>
      <Input id={id} type={type} placeholder={placeholder} required className="h-12 text-base" />
    </div>
  );
}

function AuthLayout({ title, subtitle, onSubmit, submitLabel, fields, footer, navigate }) {
  return (
    <div className="grid min-h-screen text-base lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-[#12263F] p-12 text-white lg:flex">
        <button onClick={() => navigate("landing")} className="text-left text-2xl font-bold">PulseWorks</button>
        <div>
          <div className="mx-auto mb-10 max-w-sm opacity-90"><TeamIllustration /></div>
          <p className="max-w-md text-3xl font-semibold leading-snug">Tasks, documents and teamwork in one place.</p>
        </div>
        <p className="text-base text-slate-300">© 2026 PulseWorks</p>
      </div>

      <div className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold text-[#12263F]">{title}</h1>
          <p className="mt-2 text-[#4A5A6E]">{subtitle}</p>
          <form
            className="mt-8 space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit();
            }}
          >
            {fields.map((f) => <Field key={f.id} {...f} />)}
            <Button type="submit" className={`${btnLg} w-full`}>{submitLabel}</Button>
          </form>
          <div className="mt-6 text-base text-[#4A5A6E]">{footer}</div>
        </div>
      </div>
    </div>
  );
}

function LoginPage({ navigate, onLogin }) {
  return (
    <AuthLayout
      navigate={navigate}
      title="Login"
      subtitle="Enter your details to open your workspace."
      submitLabel="Login"
      onSubmit={onLogin}
      fields={[
        { id: "login-email", label: "Email", type: "email", placeholder: "you@example.com" },
        { id: "login-password", label: "Password", type: "password", placeholder: "Your password" },
      ]}
      footer={
        <>
          <p>No account yet? <button onClick={() => navigate("register")} className={link}>Register</button></p>
          <button onClick={() => navigate("landing")} className="mt-3 hover:underline">Back to home</button>
        </>
      }
    />
  );
}

function RegisterPage({ navigate }) {
  return (
    <AuthLayout
      navigate={navigate}
      title="Create an account"
      subtitle="Join your team's PulseWorks workspace."
      submitLabel="Create account"
      onSubmit={() => navigate("login")}
      fields={[
        { id: "full-name", label: "Full name", placeholder: "Your full name" },
        { id: "register-email", label: "Email", type: "email", placeholder: "you@example.com" },
        { id: "register-password", label: "Password", type: "password", placeholder: "Create a password" },
        { id: "confirm-password", label: "Confirm password", type: "password", placeholder: "Repeat your password" },
      ]}
      footer={<p>Already have an account? <button onClick={() => navigate("login")} className={link}>Login</button></p>}
    />
  );
}

const nav = ["Dashboard", "My tasks", "Projects", "Team members", "Documents", "Activity"];
const priorities = ["High", "Medium", "Low"];
const statuses = ["Pending", "In progress", "Completed"];
const projects = ["PulseWorks Core", "Documentation", "Database", "Authentication"];
const members = ["Sakthi", "Team", "Unassigned"];

const priorityHint = {
  High: "Urgent. Other work depends on it or it has a close deadline.",
  Medium: "Important, but can be planned into the normal schedule.",
  Low: "Nice to have. Do it when higher priority work is done.",
};
const barColor = { High: "bg-red-600", Medium: "bg-amber-500", Low: "bg-slate-400" };
const chipColor = {
  High: "bg-red-50 text-red-700",
  Medium: "bg-amber-50 text-amber-700",
  Low: "bg-slate-100 text-slate-600",
};

const emptyForm = {
  title: "",
  description: "",
  priority: "Medium",
  project: projects[0],
  owner: members[0],
  dueDate: "",
};

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "No due date";

function Dashboard() {
  const [tasks, setTasks] = useState([
    { id: 1, title: "Design workspace dashboard", description: "Build the main dashboard with task table and priority chart.", owner: "Sakthi", project: "PulseWorks Core", dueDate: "2026-12-05", status: "In progress", priority: "High" },
    { id: 2, title: "Prepare project documentation", description: "Write the project report, user guide and API notes.", owner: "Team", project: "Documentation", dueDate: "2026-12-12", status: "Pending", priority: "Medium" },
    { id: 3, title: "Complete authentication module", description: "Login, register and password reset flow.", owner: "Sakthi", project: "Authentication", dueDate: "2026-11-30", status: "Completed", priority: "High" },
    { id: 4, title: "Set up MongoDB collections", description: "Create collections for users, tasks and documents.", owner: "Sakthi", project: "Database", dueDate: "2026-12-08", status: "In progress", priority: "Medium" },
  ]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addTask = (e) => {
    e.preventDefault();
    const found = {};
    if (!form.title.trim()) found.title = "Enter a task title.";
    if (form.description.trim().length < 20) found.description = "Describe the task in at least 20 characters.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setTasks([...tasks, { ...form, id: Date.now(), title: form.title.trim(), description: form.description.trim(), status: "Pending" }]);
    setForm(emptyForm);
  };

  const changeStatus = (id, status) => setTasks(tasks.map((t) => (t.id === id ? { ...t, status } : t)));
  const count = (key, value) => tasks.filter((t) => t[key] === value).length;
  const recent = [...tasks].reverse().slice(0, 6);

  const box = "rounded border border-[#D9DEE5] bg-white";
  const input = "w-full rounded border border-[#D9DEE5] px-3 py-2.5";
  const label = "mb-1.5 block font-medium text-[#12263F]";

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-base text-[#4A5A6E]">
      <header className="flex items-center justify-between border-b border-[#D9DEE5] bg-white px-6 py-4">
        <h1 className="text-xl font-bold text-[#12263F]">PulseWorks</h1>
        <p>Sakthi <span className="text-slate-400">(Admin)</span></p>
      </header>

      <div className="flex">
        <aside className="hidden min-h-screen w-56 border-r border-[#D9DEE5] bg-white py-4 md:block">
          {nav.map((item, i) => (
            <a
              key={item}
              href="#"
              className={`block px-6 py-2.5 ${i === 0 ? "border-l-4 border-[#0E6B6B] bg-[#F3F5F8] font-semibold text-[#12263F]" : ""}`}
            >
              {item}
            </a>
          ))}
        </aside>

        <main className="min-w-0 flex-1 space-y-5 p-6">
          <h2 className="text-2xl font-bold text-[#12263F]">Dashboard</h2>
          <p>
            {tasks.length} tasks in total: {count("status", "Pending")} pending, {count("status", "In progress")} in progress,{" "}
            {count("status", "Completed")} completed.
          </p>

          <div className="grid gap-5 xl:grid-cols-3">
            <div className={`${box} overflow-x-auto xl:col-span-2`}>
              <h3 className="border-b border-[#D9DEE5] p-4 font-semibold text-[#12263F]">Recent tasks</h3>
              <table className="w-full min-w-[720px] text-left">
                <thead className="text-slate-500">
                  <tr>
                    <th className="p-4">Task</th>
                    <th>Project</th>
                    <th>Assigned to</th>
                    <th>Due</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((t) => (
                    <tr key={t.id} className="border-t border-[#D9DEE5] align-top">
                      <td className="max-w-xs p-4">
                        <p className="font-medium text-[#12263F]">{t.title}</p>
                        <p className="mt-1 text-sm text-slate-500">{t.description}</p>
                      </td>
                      <td className="py-4 pr-3">{t.project}</td>
                      <td className="py-4 pr-3">{t.owner}</td>
                      <td className="whitespace-nowrap py-4 pr-3">{formatDate(t.dueDate)}</td>
                      <td className="py-4 pr-3">
                        <span className={`rounded px-2 py-1 text-sm font-medium ${chipColor[t.priority]}`}>{t.priority}</span>
                      </td>
                      <td className="py-4 pr-4">
                        <select
                          value={t.status}
                          onChange={(e) => changeStatus(t.id, e.target.value)}
                          className="rounded border border-[#D9DEE5] px-2 py-1"
                        >
                          {statuses.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={`${box} p-4`}>
              <h3 className="mb-4 font-semibold text-[#12263F]">Tasks by priority</h3>
              {priorities.map((p) => {
                const n = count("priority", p);
                return (
                  <div key={p} className="mb-4 flex items-center gap-3">
                    <span className="w-16">{p}</span>
                    <div className="h-3 flex-1 rounded bg-slate-100">
                      <div className={`h-3 rounded ${barColor[p]}`} style={{ width: `${tasks.length ? (n / tasks.length) * 100 : 0}%` }} />
                    </div>
                    <span className="w-5 text-right">{n}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <form onSubmit={addTask} className={`${box} max-w-3xl p-6`} noValidate>
            <h3 className="text-lg font-semibold text-[#12263F]">Create a task</h3>
            <p className="mt-1 text-slate-500">Add enough detail that the person assigned knows what to do and how urgent it is.</p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={label} htmlFor="title">Task title</label>
                <input id="title" name="title" value={form.title} onChange={change} className={input} placeholder="For example: Build the document upload page" />
                {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className={label} htmlFor="description">Description</label>
                <textarea id="description" name="description" value={form.description} onChange={change} className={input} rows={4} placeholder="What needs to be done, and what should the finished work include?" />
                <div className="mt-1 flex justify-between text-sm">
                  <span className="text-red-600">{errors.description}</span>
                  <span className="text-slate-500">{form.description.trim().length} characters</span>
                </div>
              </div>

              <div>
                <label className={label} htmlFor="priority">Priority</label>
                <select id="priority" name="priority" value={form.priority} onChange={change} className={input}>
                  {priorities.map((p) => <option key={p}>{p}</option>)}
                </select>
                <p className="mt-1 text-sm text-slate-500">{priorityHint[form.priority]}</p>
              </div>

              <div>
                <label className={label} htmlFor="dueDate">Due date</label>
                <input id="dueDate" name="dueDate" type="date" value={form.dueDate} onChange={change} className={input} />
              </div>

              <div>
                <label className={label} htmlFor="project">Project</label>
                <select id="project" name="project" value={form.project} onChange={change} className={input}>
                  {projects.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className={label} htmlFor="owner">Assign to</label>
                <select id="owner" name="owner" value={form.owner} onChange={change} className={input}>
                  {members.map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>
            </div>

            <Button type="submit" className={`${btn} mt-6 h-11 px-6 text-base`}>Create task</Button>
          </form>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("landing");

  if (page === "login") return <LoginPage navigate={setPage} onLogin={() => setPage("dashboard")} />;
  if (page === "register") return <RegisterPage navigate={setPage} />;
  if (page === "dashboard") return <Dashboard />;
  return <LandingPage navigate={setPage} />;
}