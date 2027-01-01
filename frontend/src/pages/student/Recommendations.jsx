
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

function Recommendations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Only allow known Relaxation Centre activities.
  const activityActions = {
    breathing: {
      label: "Try Breathing Exercise",
      path: "/relaxation?activity=breathing",
    },
    meditation: {
      label: "Explore Meditation",
      path: "/relaxation?activity=meditation",
    },
    sounds: {
      label: "Listen to Calming Sounds",
      path: "/relaxation?activity=sounds",
    },
    break: {
      label: "Take a Study Break",
      path: "/relaxation?activity=break",
    },
    nature: {
      label: "Explore Nature Relaxation",
      path: "/relaxation?activity=nature",
    },
    reflection: {
      label: "Start Positive Reflection",
      path: "/relaxation?activity=reflection",
    },
  };

  const fetchRecommendations = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await fetch(
        `${API_URL}/ai/recommendations`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || result.status !== "success") {
        throw new Error(
          result.message || "Unable to generate recommendations."
        );
      }

      setData(result);
    } catch (err) {
      console.error("AI Recommendations Error:", err);
      setError(
        err.message || "Unable to connect to the AI recommendation service."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">

        {/* PAGE HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Personalised Recommendations 🌿
            </h1>

            <p className="text-gray-500 mt-2">
              AI-powered suggestions based on your current well-being.
            </p>
          </div>

          <button
            onClick={() => fetchRecommendations(true)}
            disabled={loading || refreshing}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-5 py-3 rounded-xl font-medium transition flex items-center justify-center gap-2"
          >
            <span>{refreshing ? "⏳" : "🔄"}</span>
            {refreshing ? "Generating..." : "Refresh Suggestions"}
          </button>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="bg-white p-10 rounded-2xl shadow-sm mt-8 text-center">
            <div className="text-5xl mb-4">🌿</div>

            <h2 className="text-xl font-bold text-gray-800">
              Preparing Your Recommendations
            </h2>

            <p className="text-gray-500 mt-2">
              MindCare AI is analysing your recent mood and stress information.
            </p>

            <div className="mt-5 animate-pulse text-purple-500 font-medium">
              Please wait...
            </div>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
            <div className="text-4xl mb-4">⚠️</div>

            <h2 className="text-xl font-bold text-gray-800">
              Recommendations Unavailable
            </h2>

            <p className="text-red-600 mt-2">{error}</p>

            <p className="text-gray-500 text-sm mt-2">
              Please check that the backend is running and try again.
            </p>

            <button
              onClick={() => fetchRecommendations()}
              className="mt-5 bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg"
            >
              Try Again
            </button>
          </div>
        )}

        {/* NO STUDENT DATA */}
        {!loading && !error && data && !data.has_data && (
          <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
            <div className="text-5xl mb-4">💜</div>

            <h2 className="text-xl font-bold text-gray-800">
              Let's Get to Know You
            </h2>

            <p className="text-gray-500 mt-3 leading-relaxed">
              Complete a mood check-in or stress assessment so MindCare AI
              can generate recommendations based on your information.
            </p>

            <div className="flex flex-wrap gap-3 mt-6">
              <Link
                to="/mood-checkin"
                className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl font-medium"
              >
                Daily Mood Check-in
              </Link>

              <Link
                to="/stress-assessment"
                className="bg-purple-100 hover:bg-purple-200 text-purple-700 px-5 py-3 rounded-xl font-medium"
              >
                Stress Assessment
              </Link>
            </div>
          </div>
        )}

        {/* AI RECOMMENDATIONS */}
        {!loading && !error && data && data.has_data && (
          <>
            {/* AI SUMMARY */}
            <div className="bg-white p-6 rounded-2xl shadow-sm mt-8">
              <div className="flex items-center gap-3">
                <div className="text-4xl">💜</div>

                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Your Personalised Support
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    AI analysis of your recent well-being information.
                  </p>
                </div>
              </div>

              <div className="mt-6 bg-purple-50 p-5 rounded-xl">
                <div className="flex items-center gap-2">
                  <span className="text-xl">✨</span>

                  <p className="text-purple-700 font-semibold">
                    Your Current Well-being Overview
                  </p>
                </div>

                <p className="text-gray-700 mt-3 leading-relaxed">
                  {data.summary ||
                    "Your personalised well-being analysis is ready."}
                </p>
              </div>
            </div>

            {/* RECOMMENDATION CARDS */}
            <div className="mt-8">
              <h2 className="text-xl font-bold text-gray-800">
                Recommended for You 🌱
              </h2>

              <p className="text-gray-500 text-sm mt-2">
                Suggestions generated by AI using your recent information.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                {Array.isArray(data.recommendations) &&
                  data.recommendations.map((item, index) => {
                    const activity = activityActions[item.action];

                    return (
                      <div
                        key={`${item.title}-${index}`}
                        className="bg-white border border-purple-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition flex flex-col"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="text-4xl">
                            {item.emoji || "🌿"}
                          </div>

                          <span className="text-xs font-semibold bg-purple-50 text-purple-700 px-3 py-1 rounded-full">
                            {item.category || "Well-being"}
                          </span>
                        </div>

                        <h3 className="font-bold text-gray-800 text-lg mt-4">
                          {item.title}
                        </h3>

                        <p className="text-gray-600 text-sm mt-3 leading-relaxed">
                          {item.description}
                        </p>

                        {activity && (
                          <Link
                            to={activity.path}
                            className="mt-5 inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl font-semibold text-sm transition"
                          >
                            {activity.label} →
                          </Link>
                        )}
                      </div>
                    );
                  })}
              </div>

              {(!Array.isArray(data.recommendations) ||
                data.recommendations.length === 0) && (
                <div className="bg-white p-6 rounded-xl mt-5 text-gray-500">
                  No recommendations are available right now. Try refreshing.
                </div>
              )}
            </div>

            {/* RELAXATION CENTRE LINK */}
            <div className="bg-purple-50 p-6 rounded-2xl mt-8">
              <h2 className="font-bold text-gray-800 text-lg">
                Need a Little Break? 🌿
              </h2>

              <p className="text-gray-600 text-sm mt-2">
                Explore all the relaxation activities available in MindCare.
              </p>

              <Link
                to="/relaxation"
                className="inline-flex mt-4 bg-white text-purple-700 hover:bg-purple-100 px-5 py-3 rounded-xl font-semibold transition"
              >
                Visit Relaxation Centre →
              </Link>
            </div>

            {/* AI REMINDER */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-2xl mt-8">
              <h2 className="font-bold text-gray-800">
                A Small Reminder 💜
              </h2>

              <p className="text-gray-600 text-sm mt-3 leading-relaxed">
                {data.reminder ||
                  "Take things one step at a time. Small changes can make a difference."}
              </p>
            </div>

            {/* DISCLAIMER */}
            <div className="bg-white p-5 rounded-2xl shadow-sm mt-6 mb-6">
              <p className="text-gray-500 text-xs leading-relaxed">
                These AI-generated recommendations are general well-being
                suggestions, not medical advice or a diagnosis. You can
                choose the suggestions that feel useful and manageable.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Recommendations;
