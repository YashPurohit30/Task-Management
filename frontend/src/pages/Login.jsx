import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    setErr("");
    try {
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      nav("/tasks");
    } catch (e2) {
      setErr(e2.response?.data?.message || "Login failed");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border bg-white/70 backdrop-blur-xl shadow-sm p-6 md:p-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-extrabold text-gray-900">Login</div>
            <div className="text-sm text-gray-600 mt-1">
              Please sign in to continue.
            </div>
          </div>
          <div className="h-10 w-10 rounded-2xl border bg-black text-white flex items-center justify-center font-bold">
            TM
          </div>
        </div>

        {err && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {err}
          </div>
        )}

        <form onSubmit={submit} className="mt-6 grid gap-3">
          <label className="grid gap-1">
            <span className="text-xs font-semibold text-gray-700">Email</span>
            <input
              className="border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-black/10 bg-white"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>

          <label className="grid gap-1">
            <span className="text-xs font-semibold text-gray-700">Password</span>
            <input
              className="border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-black/10 bg-white"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>

          <button className="mt-2 rounded-xl bg-black text-white px-4 py-2 font-semibold hover:opacity-90 active:scale-[0.99] transition">
            Login
          </button>

          <div className="mt-2 text-sm text-gray-700">
            No account?{" "}
            <Link to="/register" className="font-semibold underline">
              Register
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
