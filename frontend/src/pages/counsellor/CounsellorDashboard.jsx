
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../../api";

const API = API_URL;

function CounsellorDashboard() {
  const navigate = useNavigate();

  const [studentCount, setStudentCount] = useState(null);
  const [assessmentCount, setAssessmentCount] = useState(null);
  const [supportCount, setSupportCount] = useState(null);
  const [counsellingRequestCount, setCounsellingRequestCount] = useState(null);

  const [counsellor, setCounsellor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("Overview");

  // Students
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState("");

  // Stress Analytics
  const [analytics, setAnalytics] = useState({
    low: 0,
    moderate: 0,
    high: 0,
    total: 0
  });

  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState("");

  // Counselling Requests
  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [conversationMessages, setConversationMessages] = useState([]);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [counsellorReply, setCounsellorReply] = useState("");
  const [replyLoading, setReplyLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [counsellingNotice, setCounsellingNotice] = useState("");

  // Manage Counsellors
  const [newCounsellorName, setNewCounsellorName] = useState("");
  const [newCounsellorEmail, setNewCounsellorEmail] = useState("");
  const [selectedCollegeId, setSelectedCollegeId] = useState("");

  const [colleges, setColleges] = useState([]);
  const [collegesLoading, setCollegesLoading] = useState(false);
  const [collegesError, setCollegesError] = useState("");

  const [newCollegeName, setNewCollegeName] = useState("");
  const [addingCollege, setAddingCollege] = useState(false);
  const [collegeMessage, setCollegeMessage] = useState("");

  const [createCounsellorMessage, setCreateCounsellorMessage] = useState("");
  const [creatingCounsellor, setCreatingCounsellor] = useState(false);

  const [counsellors, setCounsellors] = useState([]);
  const [counsellorsLoading, setCounsellorsLoading] = useState(false);
  const [counsellorsError, setCounsellorsError] = useState("");
  const [updatingCounsellorId, setUpdatingCounsellorId] = useState(null);
  const [counsellorManagementMessage, setCounsellorManagementMessage] = useState("");

  // Sidebar menu
  const menuItems = [
    { name: "Overview", icon: "🏠" },
    { name: "Students", icon: "👥" },
    { name: "Stress Analytics", icon: "📊" },
    { name: "Counselling Requests", icon: "💬" },
    { name: "Reports", icon: "📄" },

    ...(counsellor?.role === "head"
      ? [{ name: "Manage Counsellors", icon: "👨‍💼" }]
      : [])
  ];

  // Check counsellor authentication
  useEffect(() => {
    const checkCounsellor = async () => {
      try {
        const response = await fetch(`${API}/counsellors/me`, {
          credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Authentication failed");
        }

        setCounsellor(data.counsellor);

        fetchStudentCount();
        fetchAssessmentCount();
        fetchOverviewCounts();

      } catch (error) {
        console.error("Counsellor authentication error:", error);
        navigate("/counsellor-login", { replace: true });

      } finally {
        setLoading(false);
      }
    };

    checkCounsellor();
  }, [navigate]);

  // Fetch registered student count
  const fetchStudentCount = async () => {
    try {
      const response = await fetch(`${API}/counsellors/student-count`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch student count.");
      }

      setStudentCount(Number(data.total_students));

    } catch (error) {
      console.error("Student count error:", error);
    }
  };

  // Fetch stress assessment count
  const fetchAssessmentCount = async () => {
    try {
      const response = await fetch(`${API}/counsellors/assessment-count`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch assessment count.");
      }

      setAssessmentCount(Number(data.total_assessments));

    } catch (error) {
      console.error("Assessment count error:", error);
    }
  };

  // Fetch overview dashboard counts
  const fetchOverviewCounts = async () => {
    try {
      const response = await fetch(`${API}/counsellors/overview-counts`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load overview counts.");
      }

      setSupportCount(Number(data.students_needing_support) || 0);
      setCounsellingRequestCount(Number(data.counselling_requests) || 0);

    } catch (error) {
      console.error("Overview counts error:", error);
    }
  };

  // Fetch students from counsellor's college
  const fetchCollegeStudents = async () => {
    setStudentsLoading(true);
    setStudentsError("");

    try {
      const response = await fetch(`${API}/counsellors/students`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load students.");
      }

      setStudents(data.students || []);

    } catch (error) {
      console.error("Student list error:", error);
      setStudentsError(error.message);

    } finally {
      setStudentsLoading(false);
    }
  };

  useEffect(() => {
    if (activeSection === "Students" && counsellor) {
      fetchCollegeStudents();
    }
  }, [activeSection, counsellor]);

  // Fetch college-wide stress analytics
  const fetchStressAnalytics = async () => {
    setAnalyticsLoading(true);
    setAnalyticsError("");

    try {
      const response = await fetch(`${API}/counsellors/stress-analytics`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load stress analytics.");
      }

      setAnalytics({
        low: Number(data.analytics?.low) || 0,
        moderate: Number(data.analytics?.moderate) || 0,
        high: Number(data.analytics?.high) || 0,
        total: Number(data.analytics?.total) || 0
      });

    } catch (error) {
      console.error("Stress analytics error:", error);
      setAnalyticsError(error.message);

    } finally {
      setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    if (
      (activeSection === "Stress Analytics" ||
        activeSection === "Reports") &&
      counsellor
    ) {
      fetchStressAnalytics();
    }
  }, [activeSection, counsellor]);

  // Fetch counselling requests assigned to this counsellor
  const fetchCounsellingRequests = async () => {
    setRequestsLoading(true);
    setRequestsError("");
    setCounsellingNotice("");

    try {
      const response = await fetch(
        `${API}/counselling/counsellor/requests`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load counselling requests."
        );
      }

      setRequests(data.requests || []);

      await fetchOverviewCounts();

    } catch (error) {
      console.error("Counselling requests error:", error);
      setRequestsError(error.message);

    } finally {
      setRequestsLoading(false);
    }
  };

  // Open one counselling conversation
  const openCounsellingRequest = async (publicId) => {
    setConversationLoading(true);
    setCounsellingNotice("");
    setSelectedRequest(null);
    setConversationMessages([]);

    try {
      const response = await fetch(
        `${API}/counselling/counsellor/requests/${encodeURIComponent(publicId)}`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to open this conversation."
        );
      }

      setSelectedRequest(data.request);
      setConversationMessages(data.messages || []);

    } catch (error) {
      console.error("Conversation error:", error);
      setCounsellingNotice(error.message);

    } finally {
      setConversationLoading(false);
    }
  };

  // Send counsellor reply
  const sendCounsellorReply = async (e) => {
    e.preventDefault();

    if (!counsellorReply.trim() || !selectedRequest) {
      return;
    }

    setReplyLoading(true);
    setCounsellingNotice("");

    try {
      const response = await fetch(
        `${API}/counselling/counsellor/requests/${encodeURIComponent(selectedRequest.public_id)}/message`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            message: counsellorReply.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send reply.");
      }

      setCounsellorReply("");
      setCounsellingNotice("Reply sent successfully.");

      await openCounsellingRequest(selectedRequest.public_id);
      await fetchCounsellingRequests();

    } catch (error) {
      console.error("Counsellor reply error:", error);
      setCounsellingNotice(error.message);

    } finally {
      setReplyLoading(false);
    }
  };

  // Update counselling request status
  const updateRequestStatus = async (newStatus) => {
    if (!selectedRequest) return;

    setStatusLoading(true);
    setCounsellingNotice("");

    try {
      const response = await fetch(
        `${API}/counselling/counsellor/requests/${encodeURIComponent(selectedRequest.public_id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update status.");
      }

      setCounsellingNotice(
        newStatus === "Resolved"
          ? "Resolution sent to the student for confirmation."
          : "Request status updated successfully."
      );

      await openCounsellingRequest(selectedRequest.public_id);
      await fetchCounsellingRequests();

    } catch (error) {
      console.error("Status update error:", error);
      setCounsellingNotice(error.message);

    } finally {
      setStatusLoading(false);
    }
  };

  // Load and automatically refresh counselling requests
  useEffect(() => {
    if (activeSection !== "Counselling Requests" || !counsellor) {
      return;
    }

    fetchCounsellingRequests();

    setSelectedRequest(null);
    setConversationMessages([]);

    const refreshInterval = setInterval(() => {
      fetchCounsellingRequests();
    }, 10000);

    return () => {
      clearInterval(refreshInterval);
    };
  }, [activeSection, counsellor]);

  // Fetch registered colleges
  const fetchColleges = async () => {
    setCollegesLoading(true);
    setCollegesError("");

    try {
      const response = await fetch(`${API}/counsellors/colleges`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load colleges.");
      }

      setColleges(data.colleges || []);

    } catch (error) {
      console.error("Fetch colleges error:", error);
      setCollegesError(error.message);

    } finally {
      setCollegesLoading(false);
    }
  };

  // Add a new college
  const handleAddCollege = async (e) => {
    e.preventDefault();

    if (!newCollegeName.trim()) {
      setCollegeMessage("Please enter a college name.");
      return;
    }

    setAddingCollege(true);
    setCollegeMessage("");

    try {
      const response = await fetch(`${API}/counsellors/colleges`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          college_name: newCollegeName.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add college.");
      }

      setCollegeMessage(
        data.message || "College added successfully."
      );

      setNewCollegeName("");

      await fetchColleges();

    } catch (error) {
      console.error("Add college error:", error);
      setCollegeMessage(error.message);

    } finally {
      setAddingCollege(false);
    }
  };

  // Fetch all counsellors
  const fetchAllCounsellors = async () => {
    setCounsellorsLoading(true);
    setCounsellorsError("");

    try {
      const response = await fetch(`${API}/counsellors/manage`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load counsellors.");
      }

      setCounsellors(data.counsellors || []);

    } catch (error) {
      console.error("Fetch counsellors error:", error);
      setCounsellorsError(error.message);

    } finally {
      setCounsellorsLoading(false);
    }
  };

  // Load counsellors and colleges when Manage Counsellors is opened
  useEffect(() => {
    if (
      activeSection === "Manage Counsellors" &&
      counsellor?.role === "head"
    ) {
      fetchAllCounsellors();
      fetchColleges();
    }
  }, [activeSection, counsellor]);

  // Activate or deactivate a counsellor
  const handleCounsellorStatus = async (targetId, currentStatus) => {
    const action = currentStatus ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this counsellor account?`
    );

    if (!confirmed) return;

    setUpdatingCounsellorId(targetId);
    setCounsellorManagementMessage("");

    try {
      const response = await fetch(
        `${API}/counsellors/manage/${targetId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({
            is_active: !currentStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update account status.");
      }

      setCounsellorManagementMessage(data.message);

      await fetchAllCounsellors();

    } catch (error) {
      console.error("Counsellor status update error:", error);
      setCounsellorManagementMessage(error.message);

    } finally {
      setUpdatingCounsellorId(null);
    }
  };

  // Create a new regular counsellor
  const handleCreateCounsellor = async (e) => {
    e.preventDefault();

    setCreatingCounsellor(true);
    setCreateCounsellorMessage("");

    if (!selectedCollegeId) {
      setCreateCounsellorMessage("Please select a college.");
      setCreatingCounsellor(false);
      return;
    }

    if (!newCounsellorName.trim() || !newCounsellorEmail.trim()) {
      setCreateCounsellorMessage("Please enter the counsellor's name and email.");
      setCreatingCounsellor(false);
      return;
    }

    try {
      const response = await fetch(`${API}/counsellors/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          full_name: newCounsellorName.trim(),
          email: newCounsellorEmail.trim(),
          college_id: Number(selectedCollegeId)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create counsellor.");
      }

      setCreateCounsellorMessage(
        data.message || "Counsellor account created successfully."
      );

      setNewCounsellorName("");
      setNewCounsellorEmail("");
      setSelectedCollegeId("");

      await fetchAllCounsellors();

    } catch (error) {
      console.error("Create counsellor error:", error);
      setCreateCounsellorMessage(error.message);

    } finally {
      setCreatingCounsellor(false);
    }
  };

  // Counsellor logout
  const handleLogout = async () => {
    try {
      await fetch(`${API}/counsellors/logout`, {
        method: "POST",
        credentials: "include"
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      navigate("/counsellor-login", { replace: true });
    }
  };

  // Status badge styling
  const getStatusStyle = (status) => {
    if (status === "Resolved") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Awaiting Student Confirmation") {
      return "bg-orange-100 text-orange-700";
    }

    if (status === "In Progress") {
      return "bg-blue-100 text-blue-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading dashboard...
      </div>
    );
  }

  if (!counsellor) return null;

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">

      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md min-h-screen p-6 flex flex-col">

        <h1 className="text-2xl font-bold text-purple-700 mb-2">
          MindCare
        </h1>

        <p className="text-xs text-gray-400 mb-10">
          COUNSELLOR PORTAL
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveSection(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition ${
                activeSection === item.name
                  ? "bg-purple-100 text-purple-700 font-semibold"
                  : "text-gray-600 hover:bg-purple-50"
              }`}
            >
              <span>{item.icon}</span>
              {item.name}

              {item.name === "Counselling Requests" &&
                requests.length > 0 && (
                  <span className="ml-auto text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full">
                    {requests.length}
                  </span>
                )}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-8">
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-3 rounded-xl text-red-500 hover:bg-red-50"
          >
            🚪 Logout
          </button>
        </div>

      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">

        <header className="flex justify-between items-center mb-8">

          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {activeSection}
            </h2>

            <p className="text-gray-500 mt-1">
              MindCare Counsellor Workspace
            </p>
          </div>

          <div className="bg-white px-5 py-3 rounded-xl shadow-sm">
            <p className="font-semibold text-gray-800">
              {counsellor.full_name}
            </p>

            <p className="text-xs text-gray-500">
              {counsellor.role === "head"
                ? "Head Counsellor"
                : "Counsellor"}
            </p>
          </div>

        </header>

        {/* Overview */}
        {activeSection === "Overview" ? (

          <>
            <section className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-8 rounded-2xl mb-8">

              <h2 className="text-2xl font-bold">
                Welcome, {counsellor.full_name}!
              </h2>

              <p className="mt-3 text-purple-100">
                Monitor student well-being and support a healthier
                academic environment.
              </p>

              <p className="mt-4 text-sm text-purple-100">
                College: {counsellor.college || "Not specified"}
              </p>

            </section>

            <h3 className="text-lg font-semibold text-gray-800 mb-5">
              Student Well-being Overview
            </h3>

            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

              {[
                {
                  title: "Registered Students",
                  value: studentCount === null ? "..." : studentCount,
                  icon: "👥",
                  description: "Live database count"
                },
                {
                  title: "Stress Assessments",
                  value: assessmentCount === null ? "..." : assessmentCount,
                  icon: "📝",
                  description: "Total assessment submissions"
                },
                {
                  title: "Students Needing Support",
                  value: supportCount === null ? "..." : supportCount,
                  icon: "💜",
                  description: "Latest assessment shows high stress"
                },
                {
                  title: "Counselling Requests",
                  value: counsellingRequestCount === null
                    ? "..."
                    : counsellingRequestCount,
                  icon: "💬",
                  description: "Unresolved requests assigned to you"
                }
              ].map((card) => (
                <div
                  key={card.title}
                  className="bg-white p-6 rounded-2xl shadow-sm"
                >
                  <div className="text-3xl mb-4">{card.icon}</div>

                  <p className="text-sm text-gray-500">
                    {card.title}
                  </p>

                  <h3 className="text-3xl font-bold text-purple-700 mt-2">
                    {card.value}
                  </h3>

                  <p className="text-xs text-gray-400 mt-2">
                    {card.description}
                  </p>
                </div>
              ))}

            </section>

            <section className="bg-white rounded-2xl p-6 shadow-sm mt-8">
              <h3 className="text-lg font-semibold text-gray-800">
                Quick Information
              </h3>

              <p className="text-gray-500 mt-3">
                Your counsellor dashboard is connected to student
                statistics and college-wide stress analytics.
                Private counselling requests are available in the
                Counselling Requests section.
              </p>
            </section>
          </>

        ) : activeSection === "Students" ? (

          /* Students */
          <section className="bg-white rounded-2xl p-6 shadow-sm">

            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-800">
                  Registered Students
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  Students registered from {counsellor.college}
                </p>
              </div>

              <button
                onClick={fetchCollegeStudents}
                disabled={studentsLoading}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-60"
              >
                {studentsLoading ? "Loading..." : "Refresh"}
              </button>
            </div>

            {studentsLoading ? (
              <p className="text-gray-500 py-8 text-center">
                Loading students...
              </p>
            ) : studentsError ? (
              <p className="text-red-600 bg-red-50 p-4 rounded-lg">
                {studentsError}
              </p>
            ) : students.length === 0 ? (
              <p className="text-gray-500 py-8 text-center">
                No registered students found for this college.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-purple-50 text-gray-600 text-sm">
                      <th className="p-4">Student ID</th>
                      <th className="p-4">Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Department</th>
                      <th className="p-4">Year</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => (
                      <tr
                        key={student.student_id}
                        className="border-b border-gray-100 hover:bg-purple-50"
                      >
                        <td className="p-4">
                          {student.college_student_id || student.student_id}
                        </td>

                        <td className="p-4 font-medium text-gray-800">
                          {student.full_name}
                        </td>

                        <td className="p-4 text-gray-600">
                          {student.email}
                        </td>

                        <td className="p-4 text-gray-600">
                          {student.department || "Not specified"}
                        </td>

                        <td className="p-4 text-gray-600">
                          {student.year_of_study || "Not specified"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <p className="text-sm text-gray-500 mt-4">
                  Total registered students: {students.length}
                </p>
              </div>
            )}
          </section>

        ) : activeSection === "Stress Analytics" ? (

          /* Stress Analytics */
          <section>

            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-800">
                  College Stress Overview
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  Aggregated results from student stress assessments.
                </p>
              </div>

              <button
                onClick={fetchStressAnalytics}
                disabled={analyticsLoading}
                className="px-5 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-60"
              >
                {analyticsLoading ? "Loading..." : "↻ Refresh Analytics"}
              </button>
            </div>

            {analyticsLoading ? (
              <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
                <p className="text-gray-500">
                  Loading stress analytics...
                </p>
              </div>
            ) : analyticsError ? (
              <div className="bg-red-50 text-red-600 p-5 rounded-xl">
                {analyticsError}

                <button
                  onClick={fetchStressAnalytics}
                  className="block mt-3 underline font-medium"
                >
                  Try again
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
                  {[
                    {
                      title: "Total Assessments",
                      value: analytics.total,
                      icon: "📝",
                      color: "text-purple-700"
                    },
                    {
                      title: "Low Stress",
                      value: analytics.low,
                      icon: "🟢",
                      color: "text-green-600"
                    },
                    {
                      title: "Moderate Stress",
                      value: analytics.moderate,
                      icon: "🟡",
                      color: "text-yellow-600"
                    },
                    {
                      title: "High Stress",
                      value: analytics.high,
                      icon: "🔴",
                      color: "text-red-600"
                    }
                  ].map((card) => (
                    <div
                      key={card.title}
                      className="bg-white rounded-2xl p-6 shadow-sm"
                    >
                      <div className="text-3xl mb-4">{card.icon}</div>

                      <p className="text-sm text-gray-500">
                        {card.title}
                      </p>

                      <h3 className={`text-3xl font-bold mt-2 ${card.color}`}>
                        {card.value}
                      </h3>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Stress Level Distribution
                  </h3>

                  <p className="text-sm text-gray-500 mt-1 mb-8">
                    Breakdown of all recorded assessments.
                  </p>

                  {analytics.total === 0 ? (
                    <div className="text-center py-10">
                      <div className="text-5xl mb-4">📊</div>

                      <p className="text-gray-600 font-medium">
                        No assessment data available yet.
                      </p>

                      <p className="text-sm text-gray-400 mt-2">
                        Stress analytics will appear when students
                        submit their assessments.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-7">
                      {[
                        {
                          label: "Low Stress",
                          value: analytics.low,
                          color: "bg-green-500"
                        },
                        {
                          label: "Moderate Stress",
                          value: analytics.moderate,
                          color: "bg-yellow-400"
                        },
                        {
                          label: "High Stress",
                          value: analytics.high,
                          color: "bg-red-500"
                        }
                      ].map((item) => {
                        const percentage = Math.round(
                          (item.value / analytics.total) * 100
                        );

                        return (
                          <div key={item.label}>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium text-gray-700">
                                {item.label}
                              </span>

                              <span className="text-sm text-gray-500">
                                {item.value} ({percentage}%)
                              </span>
                            </div>

                            <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${item.color}`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <p className="text-xs text-gray-400 mt-5">
                  These figures represent assessment submissions, not
                  unique students. They are aggregated by college and
                  do not display individual assessment answers.
                </p>
              </>
            )}
          </section>

        ) : activeSection === "Counselling Requests" ? (

          /* Counselling Requests */
          <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">

            <div className="bg-white rounded-2xl p-6 shadow-sm">

              <div className="flex justify-between items-center gap-2 mb-5">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Incoming Requests
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    Assigned to your account
                  </p>
                </div>

                <button
                  onClick={fetchCounsellingRequests}
                  disabled={requestsLoading}
                  className="text-sm text-purple-700 font-semibold hover:underline"
                >
                  ↻ Refresh
                </button>
              </div>

              {requestsLoading ? (
                <p className="text-gray-500 text-center py-8">
                  Loading requests...
                </p>
              ) : requestsError ? (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm">
                  {requestsError}

                  <button
                    onClick={fetchCounsellingRequests}
                    className="block mt-3 underline font-semibold"
                  >
                    Try again
                  </button>
                </div>
              ) : requests.length === 0 ? (
                <div className="text-center py-10">
                  <div className="text-4xl mb-3">📭</div>

                  <p className="font-medium text-gray-700">
                    No counselling requests
                  </p>

                  <p className="text-xs text-gray-400 mt-2">
                    New requests assigned to you will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {requests.map((item) => (
                    <button
                      key={item.public_id}
                      onClick={() => openCounsellingRequest(item.public_id)}
                      className={`w-full text-left border rounded-xl p-4 transition ${
                        selectedRequest?.public_id === item.public_id
                          ? "border-purple-400 bg-purple-50"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <p className="font-semibold text-gray-800 break-words">
                        {item.subject}
                      </p>

                      <p className="text-xs text-gray-400 mt-2">
                        {item.created_at
                          ? new Date(item.created_at).toLocaleString()
                          : "Date unavailable"}
                      </p>

                      <span
                        className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}

            </div>

            <div className="xl:col-span-2 bg-white rounded-2xl p-6 shadow-sm">

              {counsellingNotice && (
                <div className="bg-purple-50 text-purple-700 p-3 rounded-xl mb-5 text-sm">
                  {counsellingNotice}
                </div>
              )}

              {conversationLoading ? (
                <div className="text-center py-16 text-gray-500">
                  Loading conversation...
                </div>
              ) : !selectedRequest ? (
                <div className="text-center py-16">
                  <div className="text-5xl mb-4">💬</div>

                  <h3 className="text-lg font-semibold text-gray-700">
                    Select a counselling request
                  </h3>

                  <p className="text-sm text-gray-400 mt-2">
                    Choose a request from the left to read and respond
                    to the student's messages.
                  </p>
                </div>
              ) : (
                <>
                  <div className="border-b border-gray-100 pb-5 mb-5">

                    <div className="flex flex-wrap justify-between items-start gap-4">

                      <div>
                        <h3 className="text-xl font-bold text-gray-800">
                          {selectedRequest.subject}
                        </h3>

                        <p className="text-xs text-gray-400 mt-2 break-all">
                          Request ID: {selectedRequest.public_id}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          Submitted anonymously
                        </p>
                      </div>

                      <span
                        className={`px-3 py-2 rounded-full text-xs font-semibold ${getStatusStyle(selectedRequest.status)}`}
                      >
                        {selectedRequest.status}
                      </span>

                    </div>

                    <div className="mt-5">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Update Request Status
                      </label>

                      <select
                        value={selectedRequest.status}
                        onChange={(e) => updateRequestStatus(e.target.value)}
                        disabled={
                          statusLoading ||
                          selectedRequest.status === "Awaiting Student Confirmation" ||
                          selectedRequest.status === "Resolved"
                        }
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 disabled:opacity-60"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Awaiting Student Confirmation">
                          Awaiting Student Confirmation
                        </option>
                        <option value="Resolved">Resolved</option>
                      </select>

                      {statusLoading && (
                        <span className="text-xs text-gray-400 ml-3">
                          Updating...
                        </span>
                      )}

                      {selectedRequest.status === "Awaiting Student Confirmation" && (
                        <p className="text-sm text-orange-600 mt-2">
                          Waiting for the student to confirm whether their
                          issue is resolved.
                        </p>
                      )}

                      {selectedRequest.status === "Resolved" && (
                        <p className="text-sm text-green-600 mt-2">
                          The student confirmed that their issue is resolved.
                        </p>
                      )}
                    </div>

                  </div>

                  <div className="space-y-4 mb-6 max-h-[450px] overflow-y-auto pr-2">

                    {conversationMessages.length === 0 ? (
                      <p className="text-center text-gray-400 py-8">
                        No messages available.
                      </p>
                    ) : (
                      conversationMessages.map((item) => (
                        <div
                          key={item.message_id}
                          className={`p-4 rounded-xl max-w-[90%] ${
                            item.sender_type === "Counsellor"
                              ? "bg-indigo-100 ml-auto"
                              : "bg-gray-100 mr-auto"
                          }`}
                        >
                          <p className="text-xs font-semibold text-gray-500 mb-2">
                            {item.sender_type === "Counsellor"
                              ? "You"
                              : "Student"}
                          </p>

                          <p className="text-gray-800 whitespace-pre-wrap break-words">
                            {item.message}
                          </p>

                          <p className="text-xs text-gray-400 mt-2">
                            {item.sent_at
                              ? new Date(item.sent_at).toLocaleString()
                              : ""}
                          </p>
                        </div>
                      ))
                    )}

                  </div>

                  {selectedRequest.status !== "Resolved" ? (
                    <form onSubmit={sendCounsellorReply}>

                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Your Private Reply
                      </label>

                      <textarea
                        value={counsellorReply}
                        onChange={(e) => setCounsellorReply(e.target.value)}
                        rows={4}
                        maxLength={5000}
                        placeholder="Write a supportive response to the student..."
                        className="w-full border border-gray-300 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-purple-300"
                        required
                      />

                      <div className="flex justify-between items-center mt-3 gap-3">

                        <p className="text-xs text-gray-400">
                          {counsellorReply.length}/5000 characters
                        </p>

                        <button
                          type="submit"
                          disabled={replyLoading || !counsellorReply.trim()}
                          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50"
                        >
                          {replyLoading ? "Sending..." : "Send Private Reply"}
                        </button>

                      </div>

                    </form>
                  ) : (
                    <div className="bg-green-50 text-green-700 p-4 rounded-xl text-sm">
                      The student has confirmed that their issue is resolved.
                      This counselling conversation is now closed.
                    </div>
                  )}

                </>
              )}

            </div>

          </section>

        ) : activeSection === "Manage Counsellors" &&
          counsellor.role === "head" ? (

          /* Manage Counsellors */
          <section className="space-y-8">

            {/* Add New College */}
            <div className="bg-white rounded-2xl p-8 shadow-sm max-w-3xl">

              <h3 className="text-xl font-semibold text-gray-800">
                🏫 College Management
              </h3>

              <p className="text-sm text-gray-500 mt-2 mb-5">
                Add a college to the registered college list. It will
                become available when creating counsellor accounts.
              </p>

              <form onSubmit={handleAddCollege} className="space-y-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New College Name
                  </label>

                  <input
                    type="text"
                    value={newCollegeName}
                    onChange={(e) => setNewCollegeName(e.target.value)}
                    required
                    maxLength={150}
                    placeholder="Enter college name"
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>

                {collegeMessage && (
                  <p
                    role="status"
                    className="text-sm text-purple-700 bg-purple-50 p-3 rounded-lg"
                  >
                    {collegeMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={addingCollege}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50"
                >
                  {addingCollege ? "Adding..." : "Add College"}
                </button>

              </form>
            </div>

            {/* Create Counsellor */}
            <div className="bg-white rounded-2xl p-8 shadow-sm max-w-3xl">

              <div className="mb-6">
                <div className="text-3xl mb-3">👨‍💼</div>

                <h3 className="text-xl font-semibold text-gray-800">
                  Add New Counsellor
                </h3>

                <p className="text-sm text-gray-500 mt-2">
                  Create a regular counsellor account and assign it to
                  any registered college.
                </p>
              </div>

              <form onSubmit={handleCreateCounsellor} className="space-y-5">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={newCounsellorName}
                    onChange={(e) => setNewCounsellorName(e.target.value)}
                    required
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Enter full name"
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={newCounsellorEmail}
                    onChange={(e) => setNewCounsellorEmail(e.target.value)}
                    required
                    maxLength={150}
                    autoComplete="email"
                    placeholder="Enter email address"
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />

                  <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 mt-3">
                    <p className="text-sm font-semibold text-purple-800">
                      Automatic Temporary Password
                    </p>

                    <p className="text-sm text-purple-700 mt-2">
                      The counsellor's email address will automatically
                      be used as their temporary password. They must
                      create a new password when they log in for the
                      first time.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    College
                  </label>

                  {collegesLoading ? (
                    <p className="text-sm text-gray-500">
                      Loading registered colleges...
                    </p>
                  ) : collegesError ? (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                      {collegesError}

                      <button
                        type="button"
                        onClick={fetchColleges}
                        className="block mt-2 underline font-semibold"
                      >
                        Try again
                      </button>
                    </div>
                  ) : (
                    <select
                      value={selectedCollegeId}
                      onChange={(e) => setSelectedCollegeId(e.target.value)}
                      required
                      className="w-full border border-gray-300 rounded-lg p-3 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300"
                    >
                      <option value="">Select a college</option>

                      {colleges.map((college) => (
                        <option
                          key={college.college_id}
                          value={college.college_id}
                        >
                          {college.college_name}
                        </option>
                      ))}
                    </select>
                  )}

                  {!collegesLoading &&
                    !collegesError &&
                    colleges.length === 0 && (
                      <p className="text-xs text-orange-600 mt-2">
                        No colleges registered. Add a college above first.
                      </p>
                    )}
                </div>

                {createCounsellorMessage && (
                  <p
                    role="status"
                    className="text-sm text-purple-700 bg-purple-50 p-3 rounded-lg"
                  >
                    {createCounsellorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={
                    creatingCounsellor ||
                    collegesLoading ||
                    colleges.length === 0
                  }
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50"
                >
                  {creatingCounsellor
                    ? "Creating..."
                    : "Create Counsellor Account"}
                </button>

              </form>
            </div>

            {/* All Counsellors */}
            <div className="bg-white rounded-2xl p-8 shadow-sm">

              <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                <div>
                  <h3 className="text-xl font-semibold text-gray-800">
                    All Counsellors
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Manage counsellor accounts across all registered colleges.
                  </p>
                </div>

                <button
                  onClick={fetchAllCounsellors}
                  disabled={counsellorsLoading}
                  className="px-5 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
                >
                  {counsellorsLoading ? "Loading..." : "↻ Refresh"}
                </button>

              </div>

              {counsellorManagementMessage && (
                <div
                  role="status"
                  className="bg-purple-50 text-purple-700 p-4 rounded-xl mb-5 text-sm"
                >
                  {counsellorManagementMessage}
                </div>
              )}

              {counsellorsLoading ? (

                <p className="text-center text-gray-500 py-10">
                  Loading counsellors...
                </p>

              ) : counsellorsError ? (

                <div className="bg-red-50 text-red-600 p-4 rounded-xl">
                  {counsellorsError}

                  <button
                    onClick={fetchAllCounsellors}
                    className="block mt-3 underline font-semibold"
                  >
                    Try again
                  </button>
                </div>

              ) : counsellors.length === 0 ? (

                <p className="text-center text-gray-500 py-10">
                  No counsellor accounts found.
                </p>

              ) : (

                <>
                  <div className="overflow-x-auto">

                    <table className="w-full text-left">

                      <thead>
                        <tr className="bg-purple-50 text-gray-600 text-sm">
                          <th className="p-4">Name</th>
                          <th className="p-4">Email</th>
                          <th className="p-4">College</th>
                          <th className="p-4">Role</th>
                          <th className="p-4">Account Status</th>
                          <th className="p-4">Password Setup</th>
                          <th className="p-4">Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {counsellors.map((item) => (

                          <tr
                            key={item.counsellor_id}
                            className="border-b border-gray-100 hover:bg-purple-50"
                          >

                            <td className="p-4 font-medium text-gray-800">
                              {item.full_name}

                              {Number(item.counsellor_id) ===
                                Number(counsellor.counsellor_id) && (
                                <span className="block text-xs text-purple-600 mt-1">
                                  Your account
                                </span>
                              )}
                            </td>

                            <td className="p-4 text-gray-600">
                              {item.email}
                            </td>

                            <td className="p-4 text-gray-600">
                              {item.college || "Not specified"}
                            </td>

                            <td className="p-4">
                              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                                {item.role === "head"
                                  ? "Head Counsellor"
                                  : "Counsellor"}
                              </span>
                            </td>

                            <td className="p-4">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  item.is_active
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {item.is_active ? "Active" : "Inactive"}
                              </span>
                            </td>

                            <td className="p-4">
                              {item.must_change_password ? (
                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
                                  Change required
                                </span>
                              ) : (
                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                                  Completed
                                </span>
                              )}
                            </td>

                            <td className="p-4">

                              {item.role === "head" ? (

                                <span className="text-xs text-gray-400">
                                  Protected account
                                </span>

                              ) : (

                                <button
                                  onClick={() =>
                                    handleCounsellorStatus(
                                      item.counsellor_id,
                                      Boolean(item.is_active)
                                    )
                                  }
                                  disabled={
                                    updatingCounsellorId === item.counsellor_id
                                  }
                                  className={`px-4 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50 ${
                                    item.is_active
                                      ? "bg-red-500 hover:bg-red-600"
                                      : "bg-green-600 hover:bg-green-700"
                                  }`}
                                >
                                  {updatingCounsellorId === item.counsellor_id
                                    ? "Updating..."
                                    : item.is_active
                                      ? "Deactivate"
                                      : "Activate"}
                                </button>

                              )}

                            </td>

                          </tr>

                        ))}
                      </tbody>

                    </table>

                  </div>

                  <p className="text-sm text-gray-500 mt-5">
                    Total counsellor accounts: {counsellors.length}
                  </p>

                </>

              )}

            </div>

          </section>

        ) : (

          /* Reports */
          <section className="space-y-6">

            <style>{`
              @media print {
                body * {
                  visibility: hidden;
                }

                .report-print,
                .report-print * {
                  visibility: visible;
                }

                .report-print {
                  position: absolute;
                  left: 0;
                  top: 0;
                  width: 100%;
                  padding: 25px;
                }

                .no-print {
                  display: none !important;
                }
              }
            `}</style>

            <div className="flex flex-wrap justify-between items-center gap-4 no-print">
              <div>
                <h3 className="text-xl font-semibold text-gray-800">
                  College Well-being Report
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  Summary of student well-being and stress assessments.
                </p>
              </div>

              <button
                onClick={() => window.print()}
                className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl font-semibold"
              >
                🖨️ Download / Print PDF
              </button>
            </div>

            <div className="report-print space-y-6">

              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold text-purple-700">
                  MindCare
                </h2>

                <h3 className="text-xl font-semibold text-gray-800 mt-3">
                  College Well-being Report
                </h3>

                <div className="mt-4 text-sm text-gray-600 space-y-1">
                  <p>
                    <strong>College:</strong>{" "}
                    {counsellor.college || "Not specified"}
                  </p>

                  <p>
                    <strong>Prepared by:</strong>{" "}
                    {counsellor.full_name}
                  </p>

                  <p>
                    <strong>Generated on:</strong>{" "}
                    {new Date().toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-5">
                  College Overview
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">

                  <div>
                    <p className="text-sm text-gray-500">
                      Registered Students
                    </p>
                    <p className="text-3xl font-bold text-purple-700 mt-2">
                      {studentCount ?? "..."}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Stress Assessments
                    </p>
                    <p className="text-3xl font-bold text-purple-700 mt-2">
                      {assessmentCount ?? "..."}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Students Needing Support
                    </p>
                    <p className="text-3xl font-bold text-red-600 mt-2">
                      {supportCount ?? "..."}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Unresolved Counselling Requests
                    </p>
                    <p className="text-3xl font-bold text-orange-600 mt-2">
                      {counsellingRequestCount ?? "..."}
                    </p>
                  </div>

                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-5">
                  Stress Level Distribution
                </h3>

                {analyticsLoading ? (
                  <p className="text-gray-500">
                    Loading stress analytics...
                  </p>
                ) : analyticsError ? (
                  <p className="text-red-600">
                    Unable to load stress analytics: {analyticsError}
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-4 mb-6">

                      <div className="bg-green-50 rounded-xl p-4">
                        <p className="text-sm text-green-700">
                          Low
                        </p>
                        <p className="text-2xl font-bold text-green-700 mt-2">
                          {analytics.low}
                        </p>
                      </div>

                      <div className="bg-yellow-50 rounded-xl p-4">
                        <p className="text-sm text-yellow-700">
                          Moderate
                        </p>
                        <p className="text-2xl font-bold text-yellow-700 mt-2">
                          {analytics.moderate}
                        </p>
                      </div>

                      <div className="bg-red-50 rounded-xl p-4">
                        <p className="text-sm text-red-700">
                          High
                        </p>
                        <p className="text-2xl font-bold text-red-700 mt-2">
                          {analytics.high}
                        </p>
                      </div>

                    </div>

                    <p className="text-sm text-gray-500">
                      Total recorded assessments: {analytics.total}
                    </p>

                    <div className="mt-5 space-y-4">
                      {[
                        {
                          label: "Low Stress",
                          value: analytics.low,
                          color: "bg-green-500"
                        },
                        {
                          label: "Moderate Stress",
                          value: analytics.moderate,
                          color: "bg-yellow-400"
                        },
                        {
                          label: "High Stress",
                          value: analytics.high,
                          color: "bg-red-500"
                        }
                      ].map((item) => {
                        const percentage = analytics.total
                          ? Math.round(
                              (item.value / analytics.total) * 100
                            )
                          : 0;

                        return (
                          <div key={item.label}>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-gray-700">
                                {item.label}
                              </span>

                              <span className="text-gray-500">
                                {percentage}%
                              </span>
                            </div>

                            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${item.color}`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              <p className="text-xs text-gray-500">
                This report contains college-level aggregated information.
                Stress assessment figures represent submissions, not unique
                students. Counselling figures represent currently unresolved
                requests; resolved historical requests are not included.
              </p>

            </div>

          </section>

        )}

      </main>

    </div>
  );
}

export default CounsellorDashboard;
