import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import TaskCard from "../components/TaskCard";
import TaskFormModal from "../components/TaskFormModal";

export default function Tasks() {
  const me = JSON.parse(localStorage.getItem("user") || "null");
  const [data, setData] = useState({ items: [], page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);

  async function load(p = page) {
    const { data } = await api.get("/tasks", {
      params: { page: p, limit: 9, search, status: statusFilter }
    });
    setData(data);
  }

  async function loadUsersIfAdmin() {
    if (me?.role === "admin") {
      const { data } = await api.get("/users");
      setUsers(data);
    }
  }

  useEffect(() => {
    loadUsersIfAdmin();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    load(page);
    // eslint-disable-next-line
  }, [page]);

  async function createOrUpdate(payload) {
    if (editTask) {
      await api.put(`/tasks/${editTask._id}`, payload);
    } else {
      await api.post("/tasks", payload);
    }
    setOpen(false);
    setEditTask(null);
    load(1);
    setPage(1);
  }

  async function del(id) {
    if (!confirm("Are you sure you want to delete this task?")) return;
    await api.delete(`/tasks/${id}`);
    load(page);
  }

  async function statusChange(id, status) {
    await api.patch(`/tasks/${id}/status`, { status });
    load(page);
  }

  async function movePriority(id, priority) {
    await api.patch(`/tasks/${id}/priority`, { priority });
    load(page);
  }

  const grouped = useMemo(() => {
    const g = { high: [], medium: [], low: [] };
    for (const t of data.items) g[t.priority]?.push(t);
    return g;
  }, [data.items]);

  function applyFilters() {
    setPage(1);
    load(1);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      <Navbar />

      <div className="mx-auto max-w-6xl p-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <div className="text-2xl font-extrabold text-gray-900">Dashboard</div>
            <div className="text-sm text-gray-600 mt-1">
              View tasks by priority and update status quickly.
            </div>
          </div>

          <button
            onClick={() => { setEditTask(null); setOpen(true); }}
            className="rounded-xl bg-black text-white px-4 py-2 font-semibold hover:opacity-90 active:scale-[0.99] transition"
          >
            + Create Task
          </button>
        </div>

        {/* Filters bar */}
        <div className="mt-4 rounded-2xl border bg-white/70 backdrop-blur-xl shadow-sm p-3">
          <div className="flex flex-col md:flex-row gap-2 md:items-center md:justify-between">
            <div className="flex flex-col sm:flex-row gap-2 w-full">
              <input
                className="border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-black/10 bg-white w-full"
                placeholder="Search by title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                className="border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-black/10 bg-white sm:w-56"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All status</option>
                <option value="pending">pending</option>
                <option value="completed">completed</option>
              </select>

              <button
                onClick={applyFilters}
                className="rounded-xl border px-4 py-2 font-semibold hover:bg-white active:scale-[0.99] transition sm:w-32"
              >
                Apply
              </button>
            </div>

            <div className="text-xs text-gray-600">
              Showing <b>{data?.items?.length || 0}</b> tasks (page {data.page}/{data.totalPages})
            </div>
          </div>
        </div>

        {/* Priority Lists */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <PriorityColumn
            title="High Priority"
            tone="red"
            items={grouped.high}
            onEdit={(t) => { setEditTask(t); setOpen(true); }}
            onDelete={del}
            onStatus={statusChange}
            onMove={movePriority}
          />
          <PriorityColumn
            title="Medium Priority"
            tone="yellow"
            items={grouped.medium}
            onEdit={(t) => { setEditTask(t); setOpen(true); }}
            onDelete={del}
            onStatus={statusChange}
            onMove={movePriority}
          />
          <PriorityColumn
            title="Low Priority"
            tone="green"
            items={grouped.low}
            onEdit={(t) => { setEditTask(t); setOpen(true); }}
            onDelete={del}
            onStatus={statusChange}
            onMove={movePriority}
          />
        </div>

        {/* Pagination */}
        <div className="mt-5 flex items-center justify-center gap-2">
          <button
            className="rounded-xl border px-4 py-2 font-semibold disabled:opacity-50 hover:bg-white transition"
            disabled={data.page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Prev
          </button>

          <div className="rounded-xl border bg-white/70 backdrop-blur-xl px-4 py-2 text-sm">
            Page <b>{data.page}</b> / {data.totalPages}
          </div>

          <button
            className="rounded-xl border px-4 py-2 font-semibold disabled:opacity-50 hover:bg-white transition"
            disabled={data.page >= data.totalPages}
            onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
          >
            Next →
          </button>
        </div>

        <TaskFormModal
          open={open}
          onClose={() => { setOpen(false); setEditTask(null); }}
          onSubmit={createOrUpdate}
          users={users}
          initial={editTask}
        />
      </div>
    </div>
  );
}

/* --- small internal component --- */
function PriorityColumn({ title, tone, items, onEdit, onDelete, onStatus, onMove }) {
  const toneMap = {
    red: { badge: "bg-red-100 text-red-800 border-red-200" },
    yellow: { badge: "bg-yellow-100 text-yellow-800 border-yellow-200" },
    green: { badge: "bg-green-100 text-green-800 border-green-200" },
  };

  return (
    <div className="rounded-2xl border bg-white/70 backdrop-blur-xl shadow-sm p-3 hover:shadow-md transition">
      <div className="flex items-center justify-between">
        <div className="font-extrabold text-gray-900">{title}</div>
        <div className={`text-xs px-2 py-1 rounded-full border ${toneMap[tone].badge}`}>
          {items.length} tasks
        </div>
      </div>

      <div className="mt-3 grid gap-2">
        {items.map((t) => (
          <div key={t._id} onDoubleClick={() => onEdit(t)} className="cursor-pointer">
            <TaskCard task={t} onDelete={onDelete} onStatus={onStatus} onMove={onMove} />
          </div>
        ))}

        {items.length === 0 && (
          <div className="rounded-xl border bg-white px-3 py-4 text-sm text-gray-600">
            No tasks here. Create one and set priority.
          </div>
        )}
      </div>
    </div>
  );
}
