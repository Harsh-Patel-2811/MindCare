import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

function AcademicWorkload() {
  const [tasks, setTasks] = useState([]);
  const [taskName, setTaskName] = useState("");
  const [subject, setSubject] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState("Medium");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchTasks = async () => {
    try {
      const response = await fetch(
        `${API_URL}/tasks/history`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (response.ok) {
        setTasks(data.tasks || []);
      } else {
        setMessage(data.message || "Unable to load tasks.");
      }
    } catch (error) {
      setMessage("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async () => {
    if (!taskName.trim() || !subject.trim() || !deadline) {
      setMessage("Please fill in all task details.");
      return;
    }

    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/tasks/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            task_name: taskName.trim(),
            subject: subject.trim(),
            deadline,
            priority,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setTaskName("");
        setSubject("");
        setDeadline("");
        setPriority("Medium");

        setMessage(data.message);
        await fetchTasks();
      } else {
        setMessage(data.message || "Unable to add task.");
      }
    } catch (error) {
      setMessage("Unable to connect to the backend.");
    }
  };

  const toggleTask = async (task) => {
    const newStatus =
      task.status === "Completed" ? "Pending" : "Completed";

    try {
      const response = await fetch(
        `${API_URL}/tasks/update/${task.task_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        await fetchTasks();
      } else {
        setMessage(data.message || "Unable to update task.");
      }
    } catch (error) {
      setMessage("Unable to connect to the backend.");
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const response = await fetch(
        `${API_URL}/tasks/delete/${taskId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        await fetchTasks();
      } else {
        setMessage(data.message || "Unable to delete task.");
      }
    } catch (error) {
      setMessage("Unable to connect to the backend.");
    }
  };

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">
        <h1 className="text-3xl font-bold text-gray-800">
          Academic Workload Tracker 📚
        </h1>

        <p className="text-gray-500 mt-2">
          Organise your academic tasks and keep track of your workload.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <p className="text-gray-500">Total Tasks</p>
            <h2 className="text-3xl font-bold text-purple-700 mt-2">
              {tasks.length}
            </h2>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <p className="text-gray-500">Pending Tasks</p>
            <h2 className="text-3xl font-bold text-orange-500 mt-2">
              {pendingTasks}
            </h2>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <p className="text-gray-500">Completed Tasks</p>
            <h2 className="text-3xl font-bold text-green-600 mt-2">
              {completedTasks}
            </h2>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
          <h2 className="text-xl font-bold text-gray-800">
            Add Academic Task
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Task Name
              </label>

              <input
                type="text"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                placeholder="e.g. Complete project report"
                className="w-full border border-gray-200 rounded-xl p-3"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Subject
              </label>

              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Computer Science"
                className="w-full border border-gray-200 rounded-xl p-3"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Deadline
              </label>

              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Priority
              </label>

              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>

          <button
            onClick={addTask}
            className="mt-6 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold"
          >
            + Add Task
          </button>

          {message && (
            <p className="mt-4 text-sm text-purple-700 font-medium">
              {message}
            </p>
          )}
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
          <h2 className="text-xl font-bold text-gray-800 mb-5">
            Your Academic Tasks
          </h2>

          {loading ? (
            <p className="text-gray-500">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="text-gray-500">
              No tasks added yet. Add your first academic task above.
            </p>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <div
                  key={task.task_id}
                  className="border border-gray-100 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={task.status === "Completed"}
                      onChange={() => toggleTask(task)}
                      className="mt-1 w-5 h-5 accent-purple-600"
                    />

                    <div>
                      <h3
                        className={`font-semibold ${
                          task.status === "Completed"
                            ? "line-through text-gray-400"
                            : "text-gray-800"
                        }`}
                      >
                        {task.task_name}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        {task.subject} • Deadline: {task.deadline}
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        Priority: {task.priority}
                      </p>

                      <span
                        className={`inline-block mt-2 px-3 py-1 rounded-lg text-xs font-medium ${
                          task.status === "Completed"
                            ? "bg-green-50 text-green-700"
                            : "bg-orange-50 text-orange-700"
                        }`}
                      >
                        {task.status}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteTask(task.task_id)}
                    className="text-red-500 hover:bg-red-50 px-4 py-2 rounded-lg"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-xs text-gray-400 mt-6">
          Your academic tasks are saved in your MindCare account.
        </p>
      </main>
    </div>
  );
}

export default AcademicWorkload;