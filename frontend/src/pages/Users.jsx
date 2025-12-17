import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";

export default function Users() {
  const nav = useNavigate();
  const me = JSON.parse(localStorage.getItem("user") || "null");
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (me?.role !== "admin") nav("/tasks");
    load();
    // eslint-disable-next-line
  }, []);

  async function load() {
    const { data } = await api.get("/users");
    setUsers(data);
  }

  async function addUser(e) {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/users", form);
      setForm({ name: "", email: "", password: "", role: "user" });
      setMsg("✅ User added");
      load();
    } catch (e2) {
      setMsg(e2.response?.data?.message || "Failed");
    }
  }

  async function removeUser(id) {
    if (!confirm("Delete this user?")) return;
    await api.delete(`/users/${id}`);
    load();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      <Navbar />
      <div className="mx-auto max-w-6xl p-4 grid gap-4">
        {/* Header */}
        <div className="flex items-end justify-between">
          <div>
            <div className="text-2xl font-extrabold text-gray-900">Admin Panel</div>
            <div className="text-sm text-gray-600 mt-1">
              Add/remove users and manage access.
            </div>
          </div>
          <div className="text-xs text-gray-600">
            Total users: <b>{users.length}</b>
          </div>
        </div>

        {/* Add user */}
        <div className="rounded-2xl border bg-white/70 backdrop-blur-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div className="font-extrabold text-gray-900">Add User</div>
            {msg && (
              <div className="text-sm rounded-xl border bg-white px-3 py-1">
                {msg}
              </div>
            )}
          </div>

          <form onSubmit={addUser} className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-2">
            <input
              className="border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-black/10 bg-white"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              className="border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-black/10 bg-white"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              className="border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-black/10 bg-white"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <select
              className="border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-black/10 bg-white"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>

            <button className="md:col-span-4 rounded-xl bg-black text-white px-4 py-2 font-semibold hover:opacity-90 active:scale-[0.99] transition">
              Add User
            </button>
          </form>
        </div>

        {/* Users list */}
        <div className="rounded-2xl border bg-white/70 backdrop-blur-xl shadow-sm p-4">
          <div className="font-extrabold text-gray-900 mb-3">Users</div>

          <div className="grid gap-2">
            {users.map((u) => (
              <div
                key={u._id}
                className="rounded-xl border bg-white p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div>
                  <div className="font-semibold text-gray-900">
                    {u.name}{" "}
                    <span className={`text-xs px-2 py-1 rounded-full border ${
                      u.role === "admin"
                        ? "bg-indigo-100 text-indigo-800 border-indigo-200"
                        : "bg-gray-100 text-gray-700 border-gray-200"
                    }`}>
                      {u.role}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600">{u.email}</div>
                </div>

                <button
                  className="rounded-xl border px-4 py-2 font-semibold hover:bg-red-50 hover:border-red-200 transition"
                  onClick={() => removeUser(u._id)}
                >
                  Delete
                </button>
              </div>
            ))}

            {users.length === 0 && (
              <div className="rounded-xl border bg-white p-4 text-sm text-gray-600">
                No users found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
