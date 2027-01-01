
import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

function SleepTracker() {
  const [bedtime, setBedtime] = useState("23:00");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [quality, setQuality] = useState("Good");

  const [saved, setSaved] = useState(false);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchSleepHistory = async () => {
    try {
      const response = await fetch(
        `${API_URL}/sleep/history`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (response.ok) {
        setRecords(data.records || []);
      } else {
        setMessage(data.message || "Unable to load sleep history.");
      }
    } catch (error) {
      setMessage("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSleepHistory();
  }, []);

  const handleSave = async () => {
    setSaved(false);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/sleep/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            bedtime,
            wake_time: wakeTime,
            sleep_quality: quality,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSaved(true);
        setMessage(data.message);
        await fetchSleepHistory();
      } else {
        setMessage(data.message || "Unable to save sleep record.");
      }
    } catch (error) {
      setMessage("Unable to connect to the backend.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">
        <h1 className="text-3xl font-bold text-gray-800">
          Sleep Tracker 🌙
        </h1>

        <p className="text-gray-500 mt-2">
          Keep track of your sleep routine and understand your rest patterns.
        </p>

        <div className="bg-white p-8 rounded-2xl shadow-sm mt-8 max-w-3xl">
          <h2 className="text-xl font-bold text-gray-800">
            Record Your Sleep
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Bedtime
              </label>

              <input
                type="time"
                value={bedtime}
                onChange={(e) => {
                  setBedtime(e.target.value);
                  setSaved(false);
                }}
                className="w-full border border-gray-200 rounded-xl p-3"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Wake-up Time
              </label>

              <input
                type="time"
                value={wakeTime}
                onChange={(e) => {
                  setWakeTime(e.target.value);
                  setSaved(false);
                }}
                className="w-full border border-gray-200 rounded-xl p-3"
              />
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-gray-700 font-medium mb-2">
              How was your sleep?
            </label>

            <select
              value={quality}
              onChange={(e) => {
                setQuality(e.target.value);
                setSaved(false);
              }}
              className="w-full border border-gray-200 rounded-xl p-3"
            >
              <option>Excellent</option>
              <option>Good</option>
              <option>Okay</option>
              <option>Poor</option>
            </select>
          </div>

          <button
            onClick={handleSave}
            className="mt-6 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold"
          >
            Save Sleep Record
          </button>

          {message && (
            <p className={`mt-4 font-medium ${
              saved ? "text-green-600" : "text-red-600"
            }`}>
              {message}
            </p>
          )}
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">
          <h2 className="text-xl font-bold text-gray-800">
            Your Sleep History 📊
          </h2>

          {loading ? (
            <p className="text-gray-500 mt-5">Loading sleep records...</p>
          ) : records.length === 0 ? (
            <p className="text-gray-500 mt-5">
              No sleep records yet. Save your first record above.
            </p>
          ) : (
            <div className="overflow-x-auto mt-5">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-purple-50 text-purple-800">
                    <th className="p-3 rounded-l-lg">Date</th>
                    <th className="p-3">Bedtime</th>
                    <th className="p-3">Wake-up</th>
                    <th className="p-3 rounded-r-lg">Quality</th>
                  </tr>
                </thead>

                <tbody>
                  {records.map((record) => (
                    <tr
                      key={record.sleep_id}
                      className="border-b border-gray-100"
                    >
                      <td className="p-3">{record.sleep_date}</td>
                      <td className="p-3">{record.bedtime}</td>
                      <td className="p-3">{record.wake_time}</td>
                      <td className="p-3">{record.sleep_quality}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <div className="text-3xl mb-3">🛏️</div>
            <h3 className="font-bold text-gray-800">Sleep Routine</h3>
            <p className="text-gray-500 text-sm mt-2">
              Try to maintain a consistent sleep and wake-up schedule.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <div className="text-3xl mb-3">📊</div>
            <h3 className="font-bold text-gray-800">Sleep Quality</h3>
            <p className="text-gray-500 text-sm mt-2">
              Notice how your rest affects your daily energy and concentration.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <div className="text-3xl mb-3">🌿</div>
            <h3 className="font-bold text-gray-800">Healthy Habits</h3>
            <p className="text-gray-500 text-sm mt-2">
              Create a calm and comfortable environment before bedtime.
            </p>
          </div>
        </div>

        <p className="text-xs text-gray-400 mt-6">
          Sleep records are stored in your MindCare account.
        </p>
      </main>
    </div>
  );
}

export default SleepTracker;
