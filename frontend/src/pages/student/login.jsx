
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../../api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/students/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email: email,
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login failed.");
        return;
      }

      setMessage("Login successful! Redirecting...");

      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);

    } catch (error) {
      setMessage("Cannot connect to the server. Please try again.");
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

          <h2 className="text-2xl font-bold text-gray-800 mt-6">
            Welcome Back!
          </h2>

          <p className="text-gray-500 mt-2">
            Continue your well-being journey.
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Email Address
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

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-gray-600">
              <input type="checkbox" />
              Remember me
            </label>

            <button
              type="button"
              className="text-purple-700 font-semibold"
            >
              Forgot Password?
            </button>
          </div>

          {message && (
            <p className="text-center text-sm font-medium text-purple-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 text-white py-3 rounded-xl font-semibold hover:bg-purple-700 transition disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login to MindCare"}
          </button>

        </form>

        <p className="text-center text-gray-600 mt-7 text-sm">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-purple-700 font-semibold cursor-pointer"
          >
            Create Account
          </Link>
        </p>

        <p className="text-center text-gray-400 text-xs mt-8">
          Your well-being matters. Take one step at a time.
        </p>

      </div>
    </div>
  );
}

export default Login;
