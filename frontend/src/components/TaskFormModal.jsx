import { useEffect, useState } from "react";

export default function TaskFormModal({ open, onClose, onSubmit, users, initial }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    priority: "medium",
    assignedTo: ""
  });

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title || "",
        description: initial.description || "",
        dueDate: initial.dueDate ? initial.dueDate.slice(0, 10) : "",
        priority: initial.priority || "medium",
        assignedTo: initial.assignedTo?._id || ""
      });
    } else {
      setForm({ title: "", description: "", dueDate: "", priority: "medium", assignedTo: "" });
    }
  }, [initial, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="font-bold">{initial ? "Edit Task" : "Create Task"}</div>
          <button onClick={onClose} className="border rounded px-2 py-1">X</button>
        </div>

        <div className="mt-3 grid gap-2">
          <input
            className="border rounded px-3 py-2"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            className="border rounded px-3 py-2"
            placeholder="Description"
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <input
            type="date"
            className="border rounded px-3 py-2"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-2">
            <select
              className="border rounded px-3 py-2"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="high">high</option>
              <option value="medium">medium</option>
              <option value="low">low</option>
            </select>

            <select
              className="border rounded px-3 py-2"
              value={form.assignedTo}
              onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
            >
              <option value="">Assign (self/user)</option>
              {users?.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => onSubmit(form)}
            className="bg-black text-white rounded px-3 py-2"
          >
            {initial ? "Update" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
