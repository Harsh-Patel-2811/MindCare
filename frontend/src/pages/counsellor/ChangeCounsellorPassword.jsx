
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../../api";

const API = `${API_URL}/counsellors`;

function ChangeCounsellorPassword() {
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Verify counsellor session and password-change requirement.
  useEffect(() => {
    const verifyCounsellor = async () => {
      try {
        const response = await fetch(`${API}/me`, {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          navigate("/counsellor-login", { replace: true });
          return;
        }

        if (!data.counsellor?.must_change_password) {
          navigate("/counsellor-dashboard", { replace: true });
          return;
        }
      } catch (err) {
        console.error("COUNSELLOR SESSION CHECK ERROR:", err);
        setError("Unable to verify your login. Please try again.");
      } finally {
        setCheckingSession(false);
      }
    };

    verifyCounsellor();
  }, [navigate]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Your new passwords do not match.");
      return;
    }

    if (newPassword === currentPassword) {
      setError("Please choose a password different from your temporary password.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to change password.");
        return;
      }

      setSuccess("Your password has been changed successfully!");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/counsellor-dashboard", { replace: true });
      }, 1200);

    } catch (err) {
      console.error("PASSWORD CHANGE ERROR:", err);
      setError("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔐</div>
          <p className="text-gray-600 font-medium">
            Verifying your account...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl p-8 md:p-10">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-purple-700">
            MindCare
          </h1>

          <div className="text-5xl mt-6 mb-4">
            🔐
          </div>

          <h2 className="text-2xl font-bold text-gray-800">
            Create Your New Password
          </h2>

          <p className="text-gray-500 mt-3 leading-relaxed">
            Welcome to MindCare! Before accessing your counsellor
            dashboard, please replace your temporary password
            with a new password.
          </p>
        </div>

        <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 mb-6">
          <p className="text-purple-800 text-sm font-semibold">
            <span className="mr-2">ℹ️</span>
            First-time login security
          </p>

          <p className="text-purple-700 text-sm mt-2">
            Your temporary password must be changed before
            you can continue to the counsellor portal.
          </p>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-5">

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Current Temporary Password
            </label>

            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter your temporary password"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
              autoComplete="current-password"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              New Password
            </label>

            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Create a new password"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
              autoComplete="new-password"
              minLength={8}
              required
            />

            <p className="text-xs text-gray-400 mt-2">
              Your password must contain at least 8 characters.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Confirm New Password
            </label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Enter your new password again"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-xl">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || Boolean(success)}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-semibold transition disabled:opacity-60"
          >
            {loading
              ? "Updating Password..."
              : "Create New Password"}
          </button>

        </form>

        <p className="text-center text-gray-400 text-xs mt-8">
          MindCare | Student Well-being Support System
        </p>

      </div>
    </div>
  );
}

export default ChangeCounsellorPassword;
