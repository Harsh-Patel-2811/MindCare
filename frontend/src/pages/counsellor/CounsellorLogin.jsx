
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../../api";

function CounsellorLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/counsellors/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      if (data.counsellor?.must_change_password === true) {
        navigate("/counsellor-change-password", {
          replace: true,
        });
      } else {
        navigate("/counsellor-dashboard", {
          replace: true,
        });
      }
    } catch (err) {
      console.error("COUNSELLOR LOGIN ERROR:", err);
      setError("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 md:p-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-purple-700">
            MindCare
          </h1>

          <div className="text-5xl mt-6 mb-4">🧑‍⚕️</div>

          <h2 className="text-2xl font-bold text-gray-800">
            Counsellor Portal
          </h2>

          <p className="text-gray-500 mt-2">
            Welcome back! Sign in to continue.
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleLogin}>
          <div>
            <label className="block text-sm font-semibold mb-2">
              Official Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
              required
            />
          </div>

          {error && (
            <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 text-white py-3 rounded-xl font-semibold hover:bg-purple-700 transition disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In to Counsellor Portal"}
          </button>
        </form>

        <p className="text-center text-gray-400 text-xs mt-8">
          Authorised counsellors only.
        </p>

        <p className="text-center text-gray-400 text-xs mt-3">
          MindCare | Student Well-being Support System
        </p>
      </div>
    </div>
  );
}

export default CounsellorLogin;
