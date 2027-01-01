
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/Sidebar";

function Dashboard() {
  const [todayMood, setTodayMood] = useState(null);
  const [stressLevel, setStressLevel] = useState(null);
  const [weeklyCount, setWeeklyCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [moodResponse, stressResponse] = await Promise.all([
       fetch(`${API_URL}/moods/history`, {
          credentials: "include",
        }),
        fetch(`${API_URL}/stress/history`, {
          credentials: "include",
        }),
      ]);

      const moodData = await moodResponse.json();
      const stressData = await stressResponse.json();

      if (!moodResponse.ok || !stressResponse.ok) {
        throw new Error(
          moodData.message ||
          stressData.message ||
          "Unable to load dashboard data."
        );
      }

      const moods = moodData.mood_history || [];
      const assessments = stressData.history || [];

      // Get today's mood
      const today = new Date().toLocaleDateString("en-CA");

      const todaysRecords = moods.filter((record) => {
        const recordDate = new Date(
          record.checkin_date
        ).toLocaleDateString("en-CA");

        return recordDate === today;
      });

      setTodayMood(todaysRecords.length > 0 ? todaysRecords[0].mood : null);

      // Get latest stress assessment
      setStressLevel(
        assessments.length > 0
          ? assessments[0].stress_level
          : null
      );

      // Count mood check-ins from the last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setHours(0, 0, 0, 0);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

      const recentMoods = moods.filter((record) => {
        const recordDate = new Date(record.checkin_date);
        return recordDate >= sevenDaysAgo && recordDate <= new Date();
      });

      setWeeklyCount(recentMoods.length);

    } catch (error) {
      console.error("Dashboard loading error:", error);
      setError(error.message || "Unable to load dashboard information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();

    // Refresh when the student returns to the dashboard
    window.addEventListener("focus", fetchDashboardData);

    return () => {
      window.removeEventListener("focus", fetchDashboardData);
    };
  }, [fetchDashboardData]);

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Dashboard Content */}
      <main className="flex-1 min-w-0 p-6 md:p-10">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Welcome to MindCare 👋
            </h1>

            <p className="text-gray-500 mt-2">
              Your mental well-being matters. Let's take care of it.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="bg-white border border-purple-200 text-purple-700 px-4 py-2 rounded-xl hover:bg-purple-50 disabled:opacity-50"
            >
              {loading ? "Loading..." : "↻ Refresh"}
            </button>

            <div className="bg-purple-100 p-3 rounded-full text-2xl">
              👤
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Today's Mood */}
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <h2 className="text-gray-500 font-medium">
              Today's Mood
            </h2>

            <p className="text-2xl font-bold text-purple-700 mt-3">
              {loading
                ? "Loading..."
                : todayMood || "Not Checked In"}
            </p>

            <p className="text-sm text-gray-400 mt-2">
              {todayMood
                ? "Your latest mood check-in today."
                : "How are you feeling today?"}
            </p>
          </div>

          {/* Stress Overview */}
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <h2 className="text-gray-500 font-medium">
              Stress Overview
            </h2>

            <p className="text-2xl font-bold text-green-600 mt-3">
              {loading
                ? "Loading..."
                : stressLevel
                  ? `${stressLevel} Stress`
                  : "Not Available"}
            </p>

            <p className="text-sm text-gray-400 mt-2">
              {stressLevel
                ? "Based on your latest assessment."
                : "Complete an assessment to view your result."}
            </p>
          </div>

          {/* Weekly Well-being */}
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <h2 className="text-gray-500 font-medium">
              Weekly Well-being
            </h2>

            <p className="text-2xl font-bold text-purple-700 mt-3">
              {loading
                ? "Loading..."
                : `${weeklyCount} Check-ins`}
            </p>

            <p className="text-sm text-gray-400 mt-2">
              Mood check-ins during the last 7 days.
            </p>
          </div>

        </div>

        {/* Quick Actions */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-5">
            Quick Actions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <Link
              to="/mood-checkin"
              className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition block"
            >
              <h3 className="font-bold text-lg text-gray-800">
                😊 Daily Mood Check-in
              </h3>

              <p className="text-gray-500 text-sm mt-2">
                Take a moment to understand how you feel.
              </p>

              <p className="text-purple-600 font-semibold mt-4">
                Check in →
              </p>
            </Link>

            <Link
              to="/stress-assessment"
              className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition block"
            >
              <h3 className="font-bold text-lg text-gray-800">
                📊 Stress Assessment
              </h3>

              <p className="text-gray-500 text-sm mt-2">
                Understand your current stress levels.
              </p>

              <p className="text-purple-600 font-semibold mt-4">
                Start Assessment →
              </p>
            </Link>

            <Link
              to="/ai-assistant"
              className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition block"
            >
              <h3 className="font-bold text-lg text-gray-800">
                🤖 AI Assistant
              </h3>

              <p className="text-gray-500 text-sm mt-2">
                Explore helpful well-being guidance.
              </p>

              <p className="text-purple-600 font-semibold mt-4">
                Chat Now →
              </p>
            </Link>

          </div>
        </div>

      </main>
    </div>
  );
}

export default Dashboard;
