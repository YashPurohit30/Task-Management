import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const nav = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    nav("/login");
  }

  return (
    <div className="w-full border-b bg-white">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link to="/tasks" className="font-bold text-lg">Task Manager</Link>

        <div className="flex items-center gap-3">
          {user?.role === "admin" && (
            <Link to="/users" className="text-sm underline">Users</Link>
          )}
          <div className="text-sm text-gray-600">
            {user?.name} ({user?.role})
          </div>
          <button onClick={logout} className="px-3 py-1 rounded border">
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
