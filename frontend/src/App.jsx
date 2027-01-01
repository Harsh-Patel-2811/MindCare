
import ManageCounsellors from "./pages/counsellor/ManageCounsellors";
import AnonymousCounselling from "./pages/student/AnonymousCounselling";
import { useState, useEffect } from "react";
import CounsellorDashboard from "./pages/counsellor/CounsellorDashboard";
import MoodHistory from "./pages/student/MoodHistory";
import ProtectedRoute from "./components/ProtectedRoute";
import CounsellorProtectedRoute from "./components/CounsellorProtectedRoute";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Register from "./pages/student/Register";
import Login from "./pages/student/login";
import Dashboard from "./pages/student/Dashboard";
import MoodCheckin from "./pages/student/MoodCheckin";
import StressAssessment from "./pages/student/StressAssessment";
import AIAnalysis from "./pages/student/AIAnalysis";
import Recommendations from "./pages/student/Recommendations";
import AIAssistant from "./pages/student/AIAssistant";
import StressHistory from "./pages/student/StressHistory";
import Settings from "./pages/student/Settings";
import Relaxation from "./pages/student/Relaxation";
import SleepTracker from "./pages/student/SleepTracker";
import AcademicWorkload from "./pages/student/AcademicWorkload";
import ExamStressMode from "./pages/student/ExamStressMode";
import CounsellorLogin from "./pages/counsellor/CounsellorLogin";
import ChangeCounsellorPassword from "./pages/counsellor/ChangeCounsellorPassword";
import { API_URL } from "./api";

function Home() {
  const [backendStatus, setBackendStatus] = useState("Checking...");

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((response) => response.json())
      .then((data) => {
        setBackendStatus(data.message);
      })
      .catch(() => {
        setBackendStatus("Backend connection failed");
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#25233A]">
      <nav className="flex items-center justify-between px-8 md:px-16 py-5 bg-white shadow-sm">
        <h1 className="text-2xl font-bold text-purple-700">
          Mind<span className="text-indigo-500">Care</span>
        </h1>

        <div className="hidden md:flex gap-8 text-sm font-medium">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#features">Features</a>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/choose-login"
            className="px-5 py-2 text-purple-700 font-semibold"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="px-5 py-2 bg-purple-600 text-white rounded-lg"
          >
            Register
          </Link>
        </div>
      </nav>

      <div className="mt-4 p-3 bg-white rounded-xl shadow-sm">
        <p className="text-sm text-gray-600">
          Backend Status:{" "}
          <span className="font-semibold text-green-600">
            {backendStatus}
          </span>
        </p>
      </div>

      <section id="home" className="px-8 md:px-16 py-20 md:py-28">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              Your Mental Well-being Matters
            </span>

            <h2 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              Take Care of Your Mind,
              <span className="text-purple-600">
                {" "}Build a Better Future.
              </span>
            </h2>

            <p className="text-gray-600 text-lg leading-relaxed mb-8">
              College life can be challenging. MindCare helps students
              understand their stress, track their well-being and discover
              healthier ways to manage academic pressure.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/register"
                className="bg-purple-600 text-white px-7 py-3 rounded-xl font-semibold"
              >
                Get Started →
              </Link>

              <a
                href="#features"
                className="border border-purple-300 text-purple-700 px-7 py-3 rounded-xl font-semibold"
              >
                Explore Features
              </a>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8 border border-purple-100">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">🌱</div>

              <h3 className="text-2xl font-bold mb-2">
                Your Well-being Journey
              </h3>

              <p className="text-gray-500">
                Small steps can make a meaningful difference.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-purple-50 p-4 rounded-xl">
                <p className="font-semibold">😊 Mood Check-in</p>
                <p className="text-sm text-gray-500">
                  Understand how you are feeling.
                </p>
              </div>

              <div className="bg-indigo-50 p-4 rounded-xl">
                <p className="font-semibold">📊 Stress Monitoring</p>
                <p className="text-sm text-gray-500">
                  Track your stress patterns.
                </p>
              </div>

              <div className="bg-green-50 p-4 rounded-xl">
                <p className="font-semibold">🌿 Personalised Support</p>
                <p className="text-sm text-gray-500">
                  Discover helpful well-being activities.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="bg-white px-8 md:px-16 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to Feel Better
            </h2>

            <p className="text-gray-500">
              Tools designed to support your student well-being journey.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-7 rounded-2xl bg-purple-50">
              <div className="text-4xl mb-4">🧠</div>
              <h3 className="text-xl font-bold mb-3">
                AI Stress Analysis
              </h3>
              <p className="text-gray-600">
                Understand possible stress patterns through intelligent
                analysis of your voluntary check-ins and assessments.
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-indigo-50">
              <div className="text-4xl mb-4">💬</div>
              <h3 className="text-xl font-bold mb-3">
                AI Well-being Assistant
              </h3>
              <p className="text-gray-600">
                Get supportive guidance and discover practical ways
                to manage everyday academic pressure.
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-green-50">
              <div className="text-4xl mb-4">📈</div>
              <h3 className="text-xl font-bold mb-3">
                Progress Tracking
              </h3>
              <p className="text-gray-600">
                Explore your mood and stress history and understand
                how your well-being changes over time.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#25233A] text-white px-8 py-10 text-center">
        <h2 className="text-2xl font-bold mb-3">MindCare</h2>

        <p className="text-gray-300">
          Supporting students, one step at a time.
        </p>

        <p className="text-gray-400 text-sm mt-4">
          © 2026 MindCare. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

function LoginChoice() {
  return (
    <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 max-w-md w-full text-center">
        <h1 className="text-3xl font-bold text-purple-700">
          MindCare
        </h1>

        <h2 className="text-2xl font-bold text-gray-800 mt-6">
          Welcome Back!
        </h2>

        <p className="text-gray-500 mt-2 mb-8">
          Please select your login type to continue.
        </p>

        <div className="space-y-4">
          <Link
            to="/login"
            className="block w-full bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-xl font-semibold transition"
          >
            🎓 Student Login
          </Link>

          <Link
            to="/counsellor-login"
            className="block w-full border-2 border-purple-500 text-purple-700 hover:bg-purple-50 p-4 rounded-xl font-semibold transition"
          >
            👩‍🏫 Counsellor Login
          </Link>
        </div>

        <Link
          to="/"
          className="inline-block mt-8 text-sm text-gray-500 hover:text-purple-700"
        >
          ← Back to Welcome Page
        </Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/choose-login" element={<LoginChoice />} />

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/mood-checkin" element={<ProtectedRoute><MoodCheckin /></ProtectedRoute>} />
        <Route path="/stress-assessment" element={<ProtectedRoute><StressAssessment /></ProtectedRoute>} />
        <Route path="/ai-analysis" element={<ProtectedRoute><AIAnalysis /></ProtectedRoute>} />
        <Route path="/recommendations" element={<ProtectedRoute><Recommendations /></ProtectedRoute>} />
        <Route path="/ai-assistant" element={<ProtectedRoute><AIAssistant /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/stress-history" element={<ProtectedRoute><StressHistory /></ProtectedRoute>} />

        <Route
          path="/mood-history"
          element={
            <ProtectedRoute>
              <MoodHistory />
            </ProtectedRoute>
          }
        />

        <Route path="/relaxation" element={<ProtectedRoute><Relaxation /></ProtectedRoute>} />
        <Route path="/sleep-tracker" element={<ProtectedRoute><SleepTracker /></ProtectedRoute>} />
        <Route path="/academic-workload" element={<ProtectedRoute><AcademicWorkload /></ProtectedRoute>} />
        <Route path="/exam-stress-mode" element={<ProtectedRoute><ExamStressMode /></ProtectedRoute>} />

        <Route path="/counsellor-login" element={<CounsellorLogin />} />

        <Route
          path="/counsellor-change-password"
          element={<ChangeCounsellorPassword />}
        />

        <Route
          path="/anonymous-counselling"
          element={
            <ProtectedRoute>
              <AnonymousCounselling />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-counsellors"
          element={
            <CounsellorProtectedRoute>
              <ManageCounsellors />
            </CounsellorProtectedRoute>
          }
        />

        <Route
          path="/counsellor-dashboard"
          element={
            <CounsellorProtectedRoute>
              <CounsellorDashboard />
            </CounsellorProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
