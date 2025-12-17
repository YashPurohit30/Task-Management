import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    setErr("");
    try {
      const { data } = await api.post("/auth/register", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      nav("/tasks");
    } catch (e2) {
      setErr(e2.response?.data?.message || "Register failed");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-6">
        {/* Left */}
        <div className="hidden md:flex flex-col justify-center p-8 rounded-3xl border bg-white/60 backdrop-blur-xl shadow-sm">
          <div className="text-xs font-semibold tracking-wider text-emerald-600">
            CREATE ACCOUNT
          </div>
          <div className="mt-2 text-3xl font-extrabold text-gray-900 leading-tight">
            Start managing tasks smartly ✅
          </div>
          <div className="mt-3 text-sm text-gray-600">
            Create tasks, assign to users, and move tasks between priority lists.
          </div>

          <div className="mt-6 rounded-2xl border bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <b>Note:</b> First registered user becomes <b>admin</b>.
          </div>
        </div>

        {/* Form */}
        <div className="rounded-3xl border bg-white/70 backdrop-blur-xl shadow-sm p-6 md:p-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-extrabold text-gray-900">Register</div>
              <div className="text-sm text-gray-600 mt-1">
                Create your account in seconds.
              </div>
            </div>
            <div className="h-10 w-10 rounded-2xl border bg-black text-white flex items-center justify-center font-bold">
              TM
            </div>
          </div>

          <div className="mt-4 rounded-2xl border bg-gray-50 px-4 py-3 text-xs text-gray-700">
            *First registered user becomes <b>admin</b>
          </div>

          {err && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {err}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 grid gap-3">
            <label className="grid gap-1">
              <span className="text-xs font-semibold text-gray-700">Name</span>
              <input
                className="border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-black/10 bg-white"
                placeholder="Your name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>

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
                placeholder="Create a strong password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </label>

            <button className="mt-2 rounded-xl bg-black text-white px-4 py-2 font-semibold hover:opacity-90 active:scale-[0.99] transition">
              Create account
            </button>

            <div className="mt-2 text-sm text-gray-700">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold underline">
                Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
