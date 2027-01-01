
import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

function MoodCheckin() {
  const [selectedMood, setSelectedMood] = useState("");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const moods = [
    { emoji: "😄", label: "Happy" },
    { emoji: "😊", label: "Good" },
    { emoji: "😐", label: "Okay" },
    { emoji: "😟", label: "Stressed" },
    { emoji: "😢", label: "Sad" },
  ];

  async function handleSubmit(event) {
    event.preventDefault();

    if (!selectedMood) {
      alert("Please select your mood first.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/moods/submit`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            mood: selectedMood,
            notes: note,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to submit check-in.");
        return;
      }

      setSubmitted(true);

    } catch (error) {
      console.error("Mood check-in error:", error);
      alert("Unable to connect to the backend.");
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">

        <h1 className="text-3xl font-bold text-gray-800">
          Daily Mood Check-in 😊
        </h1>

        <p className="text-gray-500 mt-2 mb-8">
          Take a moment for yourself. How are you feeling today?
        </p>

        {submitted ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm w-full">
            <div className="text-5xl mb-4">💜</div>

            <h2 className="text-2xl font-bold text-gray-800">
              Check-in completed!
            </h2>

            <p className="text-gray-500 mt-2">
              Thank you for sharing how you feel today.
            </p>

            <button
              onClick={() => {
                setSubmitted(false);
                setSelectedMood("");
                setNote("");
              }}
              className="mt-6 bg-purple-600 text-white px-6 py-3 rounded-xl hover:bg-purple-700"
            >
              New Check-in
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white p-8 rounded-2xl shadow-sm max-w-2xl"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-6">
              How are you feeling right now?
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {moods.map((mood) => (
                <button
                  key={mood.label}
                  type="button"
                  onClick={() => setSelectedMood(mood.label)}
                  className={`p-5 rounded-xl border-2 transition ${
                    selectedMood === mood.label
                      ? "border-purple-600 bg-purple-50"
                      : "border-gray-100 hover:border-purple-300"
                  }`}
                >
                  <span className="text-4xl block mb-2">
                    {mood.emoji}
                  </span>

                  <span className="font-medium text-gray-700">
                    {mood.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-8">
              <label className="block font-semibold text-gray-700 mb-3">
                Would you like to share anything? (Optional)
              </label>

              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows="4"
                placeholder="Write about your day, thoughts or feelings..."
                className="w-full border border-gray-200 rounded-xl p-4 outline-none focus:border-purple-500 resize-none"
              />
            </div>

            <button
              type="submit"
              className="mt-6 w-full bg-purple-600 text-white py-3 rounded-xl font-semibold hover:bg-purple-700 transition"
            >
              Submit Check-in
            </button>
          </form>
        )}

      </main>
    </div>
  );
}

export default MoodCheckin;
