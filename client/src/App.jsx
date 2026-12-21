import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import ApplicationForm from "./components/ApplicationForm";
import ApplicationList from "./components/ApplicationList";

export default function App() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ byStatus: {}, overdue: 0 });
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [list, summary] = await Promise.all([
      api(`?${new URLSearchParams({ q, status })}`),
      api("/stats"),
    ]);
    setItems(list);
    setStats(summary);
  }, [q, status]);

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [load]);

  async function run(action) {
    try {
      setError("");
      await action();
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  const send = (path, method, body) =>
    run(() => api(path, { method, body: JSON.stringify(body) }));

  async function save(form) {
    const ok = await send(
      editing ? `/${editing._id}` : "",
      editing ? "PATCH" : "POST",
      form,
    );
    if (ok) setEditing(null);
    return ok;
  }

  return (
    <main>
      <h1>Job Application Tracker</h1>
      {error && <p role="alert">{error}</p>}
      <div className="stats">
        {Object.entries(stats.byStatus).map(([k, v]) => (
          <span key={k} className={`badge ${k}`}>
            {k}: {v}
          </span>
        ))}
        <span className="badge overdue">Overdue: {stats.overdue}</span>
      </div>
      <ApplicationForm
        key={editing?._id ?? "new"}
        editing={editing}
        onSave={save}
        onCancel={() => setEditing(null)}
      />
      <input
        placeholder="Search company or role"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        {["Applied", "Assessment", "Interview", "Offer", "Rejected"].map(
          (s) => (
            <option key={s}>{s}</option>
          ),
        )}
      </select>
      <ApplicationList
        items={items}
        onEdit={setEditing}
        onStatus={(id, s) => send(`/${id}`, "PATCH", { status: s })}
        onDelete={(id) =>
          window.confirm("Delete this application?") &&
          run(() => api(`/${id}`, { method: "DELETE" }))
        }
      />
    </main>
  );
}
