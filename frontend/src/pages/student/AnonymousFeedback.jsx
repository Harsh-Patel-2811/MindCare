
import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

const API = `${API_URL}/feedback`;

function AnonymousFeedback() {
  const [category, setCategory] = useState("General");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!message.trim()) {
      setNotice("Please enter your feedback.");
      return;
    }

    setLoading(true);
    setNotice("");

    try {
      const response = await fetch(
        `${API}/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            category,
            message: message.trim(),
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setNotice("Thank you! Your feedback has been submitted.");
        setMessage("");
        setCategory("General");
      } else {
        setNotice(data.message || "Unable to submit feedback.");
      }
    } catch (error) {
      console.error("Feedback error:", error);
      setNotice("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 p-8">
        <div className="max-w-3xl mx-auto">

          <h1 className="text-3xl font-bold text-purple-700 mb-2">
            Anonymous Feedback 💬
          </h1>

          <p className="text-gray-500 mb-8">
            Your opinions help us improve MindCare and make student
            well-being support better.
          </p>

          <div className="bg-white rounded-2xl shadow-sm p-8">

            <h2 className="text-xl font-semibold mb-3">
              Share Your Feedback
            </h2>

            <p className="text-sm text-gray-500 mb-6">
              Your feedback is submitted without storing your student
              account identity. Avoid including your name or other
              identifying information in your message.
            </p>

            <form onSubmit={handleSubmit}>

              <label className="block font-medium mb-2">
                Feedback Category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-gray-300 rounded-xl p-3 mb-6 focus:outline-none focus:ring-2 focus:ring-purple-300"
              >
                <option value="General">General Feedback</option>
                <option value="Website">Website Experience</option>
                <option value="Features">Feature Suggestions</option>
                <option value="Well-being">Well-being Support</option>
                <option value="Other">Other</option>
              </select>

              <label className="block font-medium mb-2">
                Your Message
              </label>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your suggestions or feedback here..."
                rows="6"
                maxLength={5000}
                className="w-full border border-gray-300 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-purple-300"
              />

              <p className="text-xs text-gray-400 text-right mt-1 mb-5">
                {message.length}/5000 characters
              </p>

              {notice && (
                <div className="bg-purple-50 text-purple-700 p-3 rounded-xl mb-5">
                  {notice}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-700 text-white px-7 py-3 rounded-xl font-semibold disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Submit Feedback"}
              </button>

            </form>
          </div>

        </div>
      </main>
    </div>
  );
}

export default AnonymousFeedback;
