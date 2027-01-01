
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../../api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    college_student_id: "",
    college: "",
    department: "",
    year_of_study: "",
    password: "",
    confirm_password: "",
  });

  const [colleges, setColleges] = useState([]);
  const [collegesLoading, setCollegesLoading] = useState(true);
  const [collegeError, setCollegeError] = useState("");

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // LOAD REGISTERED COLLEGES
  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const response = await fetch(
          `${API_URL}/students/colleges`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load colleges."
          );
        }

        setColleges(data.colleges || []);
        setCollegeError("");
      } catch (error) {
        setCollegeError(
          error.message || "Unable to load registered colleges."
        );
      } finally {
        setCollegesLoading(false);
      }
    };

    fetchColleges();
  }, []);

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // HANDLE REGISTRATION
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (formData.password !== formData.confirm_password) {
      setMessage("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (!formData.college) {
      setMessage("Please select your college.");
      return;
    }

    if (!acceptedTerms) {
      setMessage("Please accept the Terms and Conditions.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/students/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: formData.full_name,
            email: formData.email,
            college_student_id: formData.college_student_id,
            college: formData.college,
            department: formData.department,
            year_of_study: formData.year_of_study,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Registration failed.");
        return;
      }

      setMessage("Registration successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (error) {
      setMessage("Cannot connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl p-8 md:p-12">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-purple-700">
            MindCare
          </h1>

          <h2 className="text-2xl font-bold mt-5 text-gray-800">
            Create Your Account
          </h2>

          <p className="text-gray-500 mt-2">
            Start your journey towards better well-being.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Full Name
            </label>

            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Student ID
            </label>

            <input
              type="text"
              name="college_student_id"
              value={formData.college_student_id}
              onChange={handleChange}
              placeholder="Enter your student ID"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              College Name
            </label>

            <select
              name="college"
              value={formData.college}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400 disabled:bg-gray-100"
              required
              disabled={collegesLoading || colleges.length === 0}
            >
              <option value="">
                {collegesLoading
                  ? "Loading colleges..."
                  : colleges.length === 0
                    ? "No colleges available"
                    : "Select Your College"}
              </option>

              {colleges.map((college) => (
                <option
                  key={college.college_id}
                  value={college.college_name}
                >
                  {college.college_name}
                </option>
              ))}
            </select>

            {collegeError && (
              <p className="text-sm text-red-600 mt-2">
                {collegeError}
              </p>
            )}

            {!collegesLoading &&
              !collegeError &&
              colleges.length === 0 && (
                <p className="text-sm text-gray-500 mt-2">
                  Please contact the Main Counsellor to register your college.
                </p>
              )}
          </div>

          <div className="grid md:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm font-semibold mb-2">
                Department
              </label>

              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
                required
              >
                <option value="">Select Department</option>
                <option>Computer Engineering</option>
                <option>Information Technology</option>
                <option>Mechanical Engineering</option>
                <option>Electrical Engineering</option>
                <option>Civil Engineering</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Year of Study
              </label>

              <select
                name="year_of_study"
                value={formData.year_of_study}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
                required
              >
                <option value="">Select Year</option>
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
                <option>Other</option>
              </select>
            </div>

          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Confirm Password
            </label>

            <input
              type="password"
              name="confirm_password"
              value={formData.confirm_password}
              onChange={handleChange}
              placeholder="Confirm your password"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-400"
              required
            />
          </div>

          <div className="flex items-start gap-3 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-1"
            />

            <p>
              I agree to the Terms and Conditions and understand
              that my well-being information will be handled
              according to the Privacy Policy.
            </p>
          </div>

          {message && (
            <p className="text-center text-sm font-medium text-purple-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={
              loading ||
              collegesLoading ||
              colleges.length === 0 ||
              !!collegeError
            }
            className="w-full bg-purple-600 text-white py-3 rounded-xl font-semibold hover:bg-purple-700 transition disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <p className="text-center text-gray-600 mt-6 text-sm">
          Already have an account?{" "}

          <Link
            to="/login"
            className="text-purple-700 font-semibold cursor-pointer"
          >
            Login
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Register;
