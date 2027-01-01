
import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

const API = `${API_URL}/exams`;

function ExamStressMode() {
  const [examName, setExamName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState(null);

  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [stressLevel, setStressLevel] = useState("Moderate");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchExams = async () => {
    try {
      const response = await fetch(`${API}/history`, {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to load exam plans.");
        return;
      }

      setExams(data.exams || []);
    } catch (error) {
      setMessage("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async (examId) => {
    try {
      const response = await fetch(`${API}/${examId}/tasks`, {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to load preparation tasks.");
        return;
      }

      setTasks(data.tasks || []);
    } catch (error) {
      setMessage("Unable to load preparation tasks.");
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (selectedExamId !== null) {
      fetchTasks(selectedExamId);
    } else {
      setTasks([]);
    }
  }, [selectedExamId]);

  const saveExam = async () => {
    if (!examName.trim() || !examDate) {
      setMessage("Please enter your exam name and date.");
      return;
    }

    try {
      const response = await fetch(`${API}/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          exam_name: examName.trim(),
          exam_date: examDate,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to save exam.");
        return;
      }

      setExamName("");
      setExamDate("");
      setMessage("Exam plan saved successfully!");

      await fetchExams();
      setSelectedExamId(data.exam_id);
    } catch (error) {
      setMessage("Unable to connect to the backend.");
    }
  };

  const addTask = async () => {
    if (!newTask.trim() || !selectedExamId) {
      setMessage("Select an exam and enter a preparation task.");
      return;
    }

    try {
      const response = await fetch(
        `${API}/${selectedExamId}/tasks/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            task_name: newTask.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to add task.");
        return;
      }

      setNewTask("");
      setMessage("Preparation task added!");
      await fetchTasks(selectedExamId);
    } catch (error) {
      setMessage("Unable to connect to the backend.");
    }
  };

  const toggleTask = async (task) => {
    const newStatus =
      task.status === "Completed" ? "Pending" : "Completed";

    try {
      const response = await fetch(
        `${API}/tasks/update/${task.task_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to update task.");
        return;
      }

      await fetchTasks(selectedExamId);
    } catch (error) {
      setMessage("Unable to connect to the backend.");
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const response = await fetch(
        `${API}/tasks/delete/${taskId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to delete task.");
        return;
      }

      setMessage("Task deleted successfully!");
      await fetchTasks(selectedExamId);
    } catch (error) {
      setMessage("Unable to connect to the backend.");
    }
  };

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completedTasks / tasks.length) * 100);

  const getDaysRemaining = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const exam = new Date(date + "T00:00:00");

    return Math.ceil(
      (exam.getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24)
    );
  };

  const getRecommendation = () => {
    if (stressLevel === "Low") {
      return {
        title: "Keep up your balanced routine 🌱",
        text: "Continue preparing at a comfortable pace. Include breaks and review what you have studied.",
      };
    }

    if (stressLevel === "Moderate") {
      return {
        title: "Take it one step at a time 🌿",
        text: "Break larger topics into smaller activities. Focus on one manageable task at a time.",
      };
    }

    return {
      title: "Your well-being matters 💜",
      text: "Take a comfortable break and consider speaking with someone you trust, such as a teacher or counsellor, if the pressure feels difficult to manage.",
    };
  };

  const recommendation = getRecommendation();

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">
        <h1 className="text-3xl font-bold text-gray-800">
          Exam Stress Mode 📝
        </h1>

        <p className="text-gray-500 mt-2">
          Organise your exam preparation while taking care of your well-being.
        </p>

        {/* Welcome */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-500 text-white p-8 rounded-2xl mt-8">
          <div className="text-4xl mb-4">🎯</div>

          <h2 className="text-2xl font-bold">
            Prepare at Your Own Pace
          </h2>

          <p className="text-purple-100 mt-3 max-w-2xl">
            Break your preparation into manageable tasks.
            Remember to include rest in your routine.
          </p>
        </div>

        {/* Add Exam */}
        <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
          <h2 className="text-xl font-bold text-gray-800">
            Add an Exam 📅
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Exam Name / Subject
              </label>

              <input
                type="text"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                placeholder="e.g. Mathematics"
                className="w-full border border-gray-200 rounded-xl p-3"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Exam Date
              </label>

              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3"
              />
            </div>
          </div>

          <button
            onClick={saveExam}
            className="mt-5 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold"
          >
            Save Exam
          </button>
        </div>

        {/* Exam List */}
        <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
          <h2 className="text-xl font-bold text-gray-800">
            Your Upcoming Exams
          </h2>

          {loading ? (
            <p className="text-gray-500 mt-4">Loading exams...</p>
          ) : exams.length === 0 ? (
            <p className="text-gray-500 mt-4">
              No exams added yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
              {exams.map((exam) => (
                <button
                  key={exam.exam_id}
                  onClick={() => {
                    setSelectedExamId(exam.exam_id);
                    setMessage("");
                  }}
                  className={`text-left border rounded-xl p-5 transition ${
                    selectedExamId === exam.exam_id
                      ? "border-purple-500 bg-purple-50"
                      : "border-gray-200 hover:border-purple-300"
                  }`}
                >
                  <h3 className="font-bold text-gray-800">
                    {exam.exam_name}
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    Exam Date: {exam.exam_date}
                  </p>

                  <p className="text-purple-700 font-semibold mt-3">
                    {getDaysRemaining(exam.exam_date) === 0
                      ? "Exam is today!"
                      : `${getDaysRemaining(exam.exam_date)} days remaining`}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Preparation Tasks */}
        {selectedExamId !== null && (
          <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
            <h2 className="text-xl font-bold text-gray-800">
              Preparation Checklist 📚
            </h2>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addTask();
                }}
                placeholder="Add a preparation task..."
                className="flex-1 border border-gray-200 rounded-xl p-3"
              />

              <button
                onClick={addTask}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold"
              >
                + Add Task
              </button>
            </div>

            <div className="mt-6 space-y-3">
              {tasks.length === 0 ? (
                <p className="text-gray-500">
                  No preparation tasks added yet.
                </p>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.task_id}
                    className="flex items-center justify-between gap-3 border border-gray-100 rounded-xl p-4"
                  >
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={task.status === "Completed"}
                        onChange={() => toggleTask(task)}
                        className="w-5 h-5 accent-purple-600"
                      />

                      <span
                        className={
                          task.status === "Completed"
                            ? "line-through text-gray-400"
                            : "text-gray-700"
                        }
                      >
                        {task.task_name}
                      </span>
                    </label>

                    <button
                      onClick={() => deleteTask(task.task_id)}
                      className="text-red-500 hover:bg-red-50 px-3 py-2 rounded-lg"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Progress */}
            <div className="mt-6 bg-purple-50 p-5 rounded-xl">
              <div className="flex justify-between">
                <p className="text-purple-700 font-semibold">
                  Preparation Progress
                </p>

                <p className="font-bold text-purple-700">
                  {progress}%
                </p>
              </div>

              <p className="text-gray-600 text-sm mt-2">
                {completedTasks} of {tasks.length} tasks completed
              </p>

              <div className="w-full bg-purple-100 rounded-full h-3 mt-3">
                <div
                  className="bg-purple-600 h-3 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Well-being */}
        <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
          <h2 className="text-xl font-bold text-gray-800">
            Exam Well-being Check-in 💜
          </h2>

          <p className="text-gray-500 mt-2">
            How are you feeling about your exams right now?
          </p>

          <select
            value={stressLevel}
            onChange={(e) => setStressLevel(e.target.value)}
            className="w-full md:w-1/2 border border-gray-200 rounded-xl p-3 mt-5"
          >
            <option value="Low">Low</option>
            <option value="Moderate">Moderate</option>
            <option value="High">High</option>
          </select>

          <div className="bg-green-50 p-5 rounded-xl mt-6">
            <h3 className="font-bold text-green-700">
              {recommendation.title}
            </h3>

            <p className="text-gray-600 mt-2">
              {recommendation.text}
            </p>
          </div>
        </div>

        {message && (
          <p className="mt-5 text-purple-700 font-medium">
            {message}
          </p>
        )}

        <p className="text-xs text-gray-400 mt-6">
          Your exam plans and preparation tasks are saved to your MindCare account.
        </p>
      </main>
    </div>
  );
}

export default ExamStressMode;
