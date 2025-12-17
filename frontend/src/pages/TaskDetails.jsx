import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";

export default function TaskDetails() {
  const { id } = useParams();
  const [task, setTask] = useState(null);

  useEffect(() => {
    api.get(`/tasks/${id}`).then((r) => setTask(r.data));
  }, [id]);

  if (!task) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
        <Navbar />
        <div className="mx-auto max-w-3xl p-4">
          <div className="rounded-2xl border bg-white/70 backdrop-blur-xl shadow-sm p-6">
            Loading...
          </div>
        </div>
      </div>
    );
  }

  const chip = (text, type) => {
    const map = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
      high: "bg-red-100 text-red-800 border-red-200",
      medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
      low: "bg-emerald-100 text-emerald-800 border-emerald-200",
    };
    return (
      <span className={`text-xs px-2 py-1 rounded-full border ${map[type] || "bg-gray-100 border-gray-200"}`}>
        {text}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      <Navbar />
      <div className="mx-auto max-w-3xl p-4">
        <div className="rounded-2xl border bg-white/70 backdrop-blur-xl shadow-sm p-5">
          <Link to="/tasks" className="text-sm font-semibold underline">
            ← Back to tasks
          </Link>

          <div className="mt-3 flex items-start justify-between gap-3">
            <div>
              <div className="text-2xl font-extrabold text-gray-900">{task.title}</div>
              <div className="text-sm text-gray-600 mt-1">
                Due: <b>{new Date(task.dueDate).toLocaleDateString()}</b>
              </div>
            </div>

            <div className="flex gap-2 flex-wrap justify-end">
              {chip(task.status, task.status)}
              {chip(task.priority, task.priority)}
            </div>
          </div>

          <div className="mt-4 rounded-xl border bg-white p-4">
            <div className="text-xs font-semibold text-gray-500">DESCRIPTION</div>
            <div className="mt-2 text-sm text-gray-800 whitespace-pre-wrap">
              {task.description || "—"}
            </div>
          </div>

          <div className="mt-4 grid sm:grid-cols-2 gap-3">
            <InfoCard label="Assigned To" value={`${task.assignedTo?.name || "—"} (${task.assignedTo?.email || "-"})`} />
            <InfoCard label="Created By" value={`${task.createdBy?.name || "—"} (${task.createdBy?.email || "-"})`} />
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="text-xs font-semibold text-gray-500">{label}</div>
      <div className="mt-2 text-sm font-semibold text-gray-900">{value}</div>
    </div>
  );
}
