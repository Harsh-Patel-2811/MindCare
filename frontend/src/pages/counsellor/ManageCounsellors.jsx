import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

const API = API_URL;

function ManageCounsellors() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/counsellors/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create counsellor.");
      }

      setMessage("Counsellor account created successfully!");

      setFullName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800">
            Manage Counsellors
          </h1>

          <p className="text-gray-500 mt-2 mb-8">
            Create new counsellor accounts for your college.
          </p>

          <div className="bg-white rounded-2xl shadow-sm p-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Add New Counsellor
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-400"
                  placeholder="Enter counsellor's full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-400"
                  placeholder="Enter email address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Temporary Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-400"
                  placeholder="Minimum 8 characters"
                />
              </div>

              {message && (
                <p className="text-sm text-purple-700 bg-purple-50 p-3 rounded-lg">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg disabled:opacity-50"
              >
                {loading ? "Creating..." : "Create Counsellor Account"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ManageCounsellors;