import { useState } from "react";

const nav = ["Dashboard", "My tasks", "Projects", "Team members", "Documents", "Activity"];
const priorities = ["High", "Medium", "Low"];
const statuses = ["Pending", "In progress", "Completed"];
const barColor = { High: "bg-red-500", Medium: "bg-orange-400", Low: "bg-gray-400" };

const startTasks = [
  { id: 1, title: "Design workspace dashboard", owner: "Sakthi", status: "In progress", priority: "High" },
  { id: 2, title: "Prepare project documentation", owner: "Team", status: "Pending", priority: "Medium" },
  { id: 3, title: "Complete authentication module", owner: "Sakthi", status: "Completed", priority: "High" },
  { id: 4, title: "Set up MongoDB collections", owner: "Sakthi", status: "In progress", priority: "Medium" },
];

const field = "w-full border border-gray-300 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600";

function App() {
  const [tasks, setTasks] = useState(startTasks);
  const [form, setForm] = useState({ title: "", description: "", priority: "Low" });

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addTask = () => {
    if (!form.title.trim()) return;
    setTasks([...tasks, { id: Date.now(), title: form.title, owner: "Sakthi", status: "Pending", priority: form.priority }]);
    setForm({ title: "", description: "", priority: "Low" });
  };

  const changeStatus = (id, status) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status } : t)));

  const count = (key, value) => tasks.filter((t) => t[key] === value).length;
  const recent = [...tasks].reverse().slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-100 text-sm text-gray-800">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <h1 className="text-lg font-bold">PulseWorks AI</h1>
        <p>Sakthi <span className="text-gray-500">(Admin)</span></p>
      </header>

      <div className="flex">
        <aside className="hidden min-h-screen w-48 border-r bg-white py-4 md:block">
          {nav.map((item, i) => (
            <a
              key={item}
              href="#"
              className={`block px-6 py-2 ${i === 0 ? "border-l-4 border-blue-600 bg-gray-100 font-semibold" : "text-gray-600"}`}
            >
              {item}
            </a>
          ))}
        </aside>

        <main className="flex-1 space-y-4 p-6">
          <h2 className="text-xl font-bold">Dashboard</h2>
          <p className="text-gray-600">
            {tasks.length} tasks in total: {count("status", "Pending")} pending, {count("status", "In progress")} in
            progress, {count("status", "Completed")} completed.
          </p>

          <div className="grid gap-4 lg:grid-cols-3">
            {/* Recent tasks */}
            <div className="rounded border bg-white lg:col-span-2">
              <h3 className="border-b p-3 font-semibold">Recent tasks</h3>
              <table className="w-full text-left">
                <thead className="text-gray-500">
                  <tr>
                    <th className="p-3">Task</th>
                    <th>Assigned to</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((t) => (
                    <tr key={t.id} className="border-t">
                      <td className="p-3">{t.title}</td>
                      <td>{t.owner}</td>
                      <td>{t.priority}</td>
                      <td>
                        <select
                          value={t.status}
                          onChange={(e) => changeStatus(t.id, e.target.value)}
                          className="rounded border border-gray-300 px-1 py-0.5"
                        >
                          {statuses.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Priority breakdown */}
            <div className="rounded border bg-white p-3">
              <h3 className="mb-3 font-semibold">Tasks by priority</h3>
              {priorities.map((p) => {
                const n = count("priority", p);
                return (
                  <div key={p} className="mb-3 flex items-center gap-3">
                    <span className="w-16">{p}</span>
                    <div className="h-3 flex-1 rounded bg-gray-100">
                      <div className={`h-3 rounded ${barColor[p]}`} style={{ width: `${(n / tasks.length) * 100}%` }} />
                    </div>
                    <span className="w-5 text-right">{n}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Create task */}
          <div className="max-w-md space-y-3 rounded border bg-white p-4">
            <h3 className="font-semibold">Create a task</h3>
            <input name="title" value={form.title} onChange={change} className={field} placeholder="Task title" />
            <textarea name="description" value={form.description} onChange={change} className={field} rows={2} placeholder="Description (optional)" />
            <select name="priority" value={form.priority} onChange={change} className={field}>
              {priorities.map((p) => <option key={p}>{p}</option>)}
            </select>
            <button onClick={addTask} className="rounded bg-blue-600 px-4 py-1.5 text-white hover:bg-blue-700">
              Create task
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;