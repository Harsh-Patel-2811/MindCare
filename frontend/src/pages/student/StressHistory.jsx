
import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

function StressHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchStressHistory() {
      try {
        const response = await fetch(
          `${API_URL}/stress/history`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load stress history"
          );
        }

        setHistory(data.history || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchStressHistory();
  }, []);

  const getStressStyle = (level) => {
    switch (level) {
      case "Low":
        return {
          color: "text-green-600",
          bg: "bg-green-50",
          description: "Your responses indicate a lower level of stress."
        };

      case "Moderate":
        return {
          color: "text-yellow-600",
          bg: "bg-yellow-50",
          description: "Your responses indicate some areas of stress."
        };

      case "High":
        return {
          color: "text-red-600",
          bg: "bg-red-50",
          description: "Your responses indicate a higher level of stress."
        };

      default:
        return {
          color: "text-gray-600",
          bg: "bg-gray-50",
          description: "Stress indicator unavailable."
        };
    }
  };

  const latestAssessment = history[0];

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">

        <h1 className="text-3xl font-bold text-gray-800">
          Stress History 📈
        </h1>

        <p className="text-gray-500 mt-2">
          Review your previous well-being assessments and track your progress.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <h2 className="text-gray-500 font-medium">
              Total Assessments
            </h2>

            <p className="text-3xl font-bold text-purple-700 mt-3">
              {history.length}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <h2 className="text-gray-500 font-medium">
              Latest Assessment
            </h2>

            <p className="text-xl font-bold text-purple-700 mt-3">
              {latestAssessment
                ? latestAssessment.stress_level
                : "No assessments"}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <h2 className="text-gray-500 font-medium">
              History Status
            </h2>

            <p className="text-xl font-bold text-purple-700 mt-3">
              {loading ? "Loading..." : error ? "Unavailable" : "Live Data"}
            </p>
          </div>

        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm mt-8">

          <h2 className="text-xl font-bold text-gray-800 mb-6">
            Previous Assessments
          </h2>

          {loading ? (
            <p className="text-gray-500">
              Loading your assessment history...
            </p>
          ) : error ? (
            <p className="text-red-500">
              {error}
            </p>
          ) : history.length === 0 ? (
            <p className="text-gray-500">
              You haven't completed any stress assessments yet.
            </p>
          ) : (
            <div className="space-y-5">

              {history.map((item) => {
                const style = getStressStyle(item.stress_level);

                return (
                  <div
                    key={item.assessment_id}
                    className="border border-gray-100 rounded-xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                  >

                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {new Date(item.assessment_date).toLocaleString(
                          "en-IN",
                          {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }
                        )}
                      </h3>

                      <p className="text-sm text-gray-500 mt-2">
                        {style.description}
                      </p>
                    </div>

                    <span
                      className={`${style.bg} ${style.color} px-4 py-2 rounded-lg font-semibold text-sm w-fit`}
                    >
                      {item.stress_level}
                    </span>

                  </div>
                );
              })}

            </div>
          )}

        </div>

        <p className="text-xs text-gray-400 mt-5">
          These indicators are based on your questionnaire responses.
          They are not clinical diagnoses.
        </p>

      </main>
    </div>
  );
}

export default StressHistory;
