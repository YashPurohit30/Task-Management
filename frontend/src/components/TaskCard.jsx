import { Link } from "react-router-dom";

const priorityStyles = {
  high: "border-red-300 bg-red-50",
  medium: "border-yellow-300 bg-yellow-50",
  low: "border-green-300 bg-green-50",
};

export default function TaskCard({ task, onDelete, onStatus, onMove }) {
  return (
    <div className={`border rounded-lg p-3 ${priorityStyles[task.priority]}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <Link to={`/tasks/${task._id}`} className="font-semibold hover:underline">
            {task.title}
          </Link>
          <div className="text-xs text-gray-600 mt-1">
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </div>
          <div className="text-xs mt-1">
            Status: <span className="font-medium">{task.status}</span>
          </div>
          <div className="text-xs mt-1 text-gray-700">
            Assigned: {task.assignedTo?.name || "—"}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <select
            value={task.status}
            onChange={(e) => onStatus(task._id, e.target.value)}
            className="text-xs border rounded px-2 py-1"
          >
            <option value="pending">pending</option>
            <option value="completed">completed</option>
          </select>

          <select
            value={task.priority}
            onChange={(e) => onMove(task._id, e.target.value)}
            className="text-xs border rounded px-2 py-1"
          >
            <option value="high">high</option>
            <option value="medium">medium</option>
            <option value="low">low</option>
          </select>

          <button
            onClick={() => onDelete(task._id)}
            className="text-xs border rounded px-2 py-1 hover:bg-white"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
