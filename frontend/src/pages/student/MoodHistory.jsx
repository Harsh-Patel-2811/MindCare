
import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

function MoodHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMoodHistory() {
      try {
        const response = await fetch(
          `${API_URL}/moods/history`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load mood history");
        }

        setHistory(data.mood_history || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchMoodHistory();
  }, []);

  const moodEmojis = {
    Happy: "😄",
    Good: "😊",
    Okay: "😐",
    Stressed: "😟",
    Sad: "😢",
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">
        <h1 className="text-3xl font-bold text-gray-800">
          Mood History 💜
        </h1>

        <p className="text-gray-500 mt-2 mb-8">
          Look back at your previous mood check-ins.
        </p>

        {loading ? (
          <p className="text-gray-500">Loading mood history...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : history.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <p className="text-gray-500">
              You haven't submitted any mood check-ins yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4 max-w-3xl">
            {history.map((record) => (
              <div
                key={record.checkin_id}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
              >
                <div className="flex items-center gap-4">
                  <span className="text-4xl">
                    {moodEmojis[record.mood] || "🙂"}
                  </span>

                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {record.mood}
                    </h2>

                    <p className="text-sm text-gray-500">
                      {new Date(record.created_at).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                </div>

                {record.notes && (
                  <div className="mt-4 bg-purple-50 p-4 rounded-xl">
                    <p className="text-gray-700">{record.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default MoodHistory;
