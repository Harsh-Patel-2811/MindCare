
import { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { API_URL } from "../api";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [moodStressOpen, setMoodStressOpen] = useState(
    ["/mood-checkin", "/stress-assessment", "/ai-analysis"].includes(
      location.pathname
    )
  );

  const [plannerOpen, setPlannerOpen] = useState(
    ["/academic-workload", "/exam-stress-mode"].includes(location.pathname)
  );

  const [wellbeingOpen, setWellbeingOpen] = useState(
    ["/recommendations", "/relaxation", "/sleep-tracker"].includes(
      location.pathname
    )
  );

  const navClass = ({ isActive }) =>
    isActive
      ? "block p-3 rounded-xl bg-purple-100 text-purple-700 font-semibold"
      : "block p-3 rounded-xl text-gray-600 hover:bg-purple-50";

  const groupClass =
    "w-full flex items-center justify-between p-3 rounded-xl text-gray-700 hover:bg-purple-50 font-medium";

  const handleLogout = async () => {
    try {
      const response = await fetch(
        `${API_URL}/students/logout`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (response.ok) {
        navigate("/login");
      } else {
        alert("Logout failed. Please try again.");
      }
    } catch (error) {
      console.error("Logout error:", error);
      alert("Unable to connect to the server.");
    }
  };

  return (
    <div className="w-64 min-h-screen bg-white shadow-lg p-5">

      {/* Logo */}
      <h1 className="text-2xl font-bold text-purple-700 mb-8">
        MindCare
      </h1>

      <nav className="space-y-2">

        {/* Dashboard */}
        <NavLink to="/dashboard" className={navClass}>
          🏠 Dashboard
        </NavLink>

        {/* Mood & Stress */}
        <div>
          <button
            onClick={() => setMoodStressOpen(!moodStressOpen)}
            className={groupClass}
          >
            <span>🌿 Mood & Stress</span>
            <span>{moodStressOpen ? "⌃" : "⌄"}</span>
          </button>

          {moodStressOpen && (
            <div className="ml-4 mt-1 space-y-1">
              <NavLink to="/mood-checkin" className={navClass}>
                😊 Daily Check-in
              </NavLink>

              <NavLink to="/stress-assessment" className={navClass}>
                📊 Stress Assessment
              </NavLink>

              <NavLink to="/ai-analysis" className={navClass}>
                🤖 AI Analysis
              </NavLink>
            </div>
          )}
        </div>

        {/* Study Planner */}
        <div>
          <button
            onClick={() => setPlannerOpen(!plannerOpen)}
            className={groupClass}
          >
            <span>📚 Study Planner</span>
            <span>{plannerOpen ? "⌃" : "⌄"}</span>
          </button>

          {plannerOpen && (
            <div className="ml-4 mt-1 space-y-1">
              <NavLink to="/academic-workload" className={navClass}>
                Academic Workload
              </NavLink>

              <NavLink to="/exam-stress-mode" className={navClass}>
                Exam Stress Mode
              </NavLink>
            </div>
          )}
        </div>

        {/* Well-being Tools */}
        <div>
          <button
            onClick={() => setWellbeingOpen(!wellbeingOpen)}
            className={groupClass}
          >
            <span>🌱 Well-being Tools</span>
            <span>{wellbeingOpen ? "⌃" : "⌄"}</span>
          </button>

          {wellbeingOpen && (
            <div className="ml-4 mt-1 space-y-1">
              <NavLink to="/recommendations" className={navClass}>
                Recommendations
              </NavLink>

              <NavLink to="/relaxation" className={navClass}>
                Relaxation Centre
              </NavLink>

              <NavLink to="/sleep-tracker" className={navClass}>
                Sleep Tracker
              </NavLink>
            </div>
          )}
        </div>

        {/* AI Assistant */}
        <NavLink to="/ai-assistant" className={navClass}>
          🤖 AI Assistant
        </NavLink>

        {/* Anonymous Counselling */}
        <NavLink to="/anonymous-counselling" className={navClass}>
          💬 Anonymous Counselling
        </NavLink>

        {/* Settings */}
        <NavLink to="/settings" className={navClass}>
          ⚙️ Settings
        </NavLink>

      </nav>

      {/* Logout */}
      <div className="mt-10 border-t pt-5">
        <button
          onClick={handleLogout}
          className="w-full text-left block p-3 rounded-xl text-red-500 hover:bg-red-50"
        >
          🚪 Logout
        </button>
      </div>

    </div>
  );
}

export default Sidebar;
