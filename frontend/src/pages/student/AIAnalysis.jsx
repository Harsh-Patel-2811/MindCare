import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

function AIAnalysis() {
  const [assessment, setAssessment] = useState(null);
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAnalysis() {
      try {
        const response = await fetch(
          `${API_URL}/stress/analysis`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load analysis");
        }

        setAssessment(data.assessment);
        setMoods(data.moods || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalysis();
  }, []);

  const getSuggestions = () => {
    if (!assessment) return [];

    const suggestions = [];

    if (
      assessment.workload_level === "Often" ||
      assessment.workload_level === "Very often"
    ) {
      suggestions.push(
        "Try breaking large academic tasks into smaller, manageable steps."
      );
    }

    if (
      assessment.time_management === "Difficult" ||
      assessment.time_management === "Very difficult"
    ) {
      suggestions.push(
        "Create a simple study schedule with realistic priorities and breaks."
      );
    }

    if (
      assessment.exam_pressure === "Often" ||
      assessment.exam_pressure === "Very often"
    ) {
      suggestions.push(
        "Try short revision sessions and practise relaxation before exams."
      );
    }

    if (
      assessment.rest_satisfaction === "Sometimes" ||
      assessment.rest_satisfaction === "Rarely"
    ) {
      suggestions.push(
        "Make time for regular rest and activities that help you recharge."
      );
    }

    if (
      assessment.overall_wellbeing === "Okay" ||
      assessment.overall_wellbeing === "Not very good"
    ) {
      suggestions.push(
        "Consider talking with someone you trust about how things have been going."
      );
    }

    if (suggestions.length === 0) {
      suggestions.push(
        "Continue maintaining a balanced routine and checking in with yourself regularly."
      );
    }

    return suggestions;
  };

  const getStressColor = (level) => {
    if (level === "Low") return "text-green-600 bg-green-50";
    if (level === "Moderate") return "text-yellow-600 bg-yellow-50";
    if (level === "High") return "text-red-600 bg-red-50";

    return "text-gray-600 bg-gray-50";
  };

  const moodCounts = moods.reduce((counts, item) => {
    counts[item.mood] = (counts[item.mood] || 0) + 1;
    return counts;
  }, {});

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">

        <h1 className="text-3xl font-bold text-gray-800">
          AI Stress Analysis 🤖
        </h1>

        <p className="text-gray-500 mt-2">
          Understand your well-being through your assessment and mood records.
        </p>

        {loading ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
            <p className="text-gray-500">Analysing your records...</p>
          </div>
        ) : error ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
            <p className="text-red-500">{error}</p>
          </div>
        ) : !assessment ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
            <div className="text-4xl mb-4">🧠</div>

            <h2 className="text-xl font-bold text-gray-800">
              No Assessment Available
            </h2>

            <p className="text-gray-500 mt-3">
              Complete your stress assessment first to receive your analysis.
            </p>
          </div>
        ) : (
          <>
            <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">

              <div className="text-4xl mb-4">🧠</div>

              <h2 className="text-xl font-bold text-gray-800">
                Your Well-being Overview
              </h2>

              <div className="mt-6 bg-purple-50 p-5 rounded-xl">
                <p className="text-purple-700 font-semibold">
                  Latest Stress Indicator
                </p>

                <span
                  className={`inline-block mt-3 px-4 py-2 rounded-lg font-semibold ${getStressColor(
                    assessment.stress_level
                  )}`}
                >
                  {assessment.stress_level}
                </span>
              </div>

              <p className="text-xs text-gray-400 mt-4">
                Based on your latest questionnaire responses. This is not a
                medical diagnosis.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm mt-6">

              <h2 className="text-xl font-bold text-gray-800 mb-5">
                Assessment Insights
              </h2>

              <div className="space-y-4 text-gray-600">

                <p>
                  <strong>Academic workload:</strong>{" "}
                  {assessment.workload_level}
                </p>

                <p>
                  <strong>Time management:</strong>{" "}
                  {assessment.time_management}
                </p>

                <p>
                  <strong>Exam pressure:</strong>{" "}
                  {assessment.exam_pressure}
                </p>

                <p>
                  <strong>Rest satisfaction:</strong>{" "}
                  {assessment.rest_satisfaction}
                </p>

                <p>
                  <strong>Overall well-being:</strong>{" "}
                  {assessment.overall_wellbeing}
                </p>

              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm mt-6">

              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Recent Mood Insights
              </h2>

              {moods.length === 0 ? (
                <p className="text-gray-500">
                  No mood check-ins available yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {Object.entries(moodCounts).map(([mood, count]) => (
                    <div
                      key={mood}
                      className="bg-purple-50 px-4 py-3 rounded-xl"
                    >
                      <p className="font-semibold text-purple-700">
                        {mood}
                      </p>

                      <p className="text-sm text-gray-500">
                        {count} check-in(s)
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm mt-6">

              <h2 className="text-xl font-bold text-gray-800 mb-5">
                Personalised Well-being Suggestions 🌿
              </h2>

              <div className="space-y-3">
                {getSuggestions().map((suggestion, index) => (
                  <div
                    key={index}
                    className="bg-purple-50 p-4 rounded-xl text-gray-700"
                  >
                    {suggestion}
                  </div>
                ))}
              </div>

            </div>
          </>
        )}

      </main>
    </div>
  );
}

export default AIAnalysis;