
import { useState, useEffect, useRef, useCallback } from "react";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

const API = `${API_URL}/counselling`;
const COUNSELLOR_API = `${API_URL}/counsellors`;
const STORAGE_KEY = "mindcare_counselling_requests";

function AnonymousCounselling() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const [savedRequests, setSavedRequests] = useState([]);

  const [publicId, setPublicId] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [conversation, setConversation] = useState(null);
  const [reply, setReply] = useState("");
  const [conversationLoading, setConversationLoading] = useState(false);
  const [confirmationLoading, setConfirmationLoading] = useState(false);

  // Counsellor selection
  const [counsellors, setCounsellors] = useState([]);
  const [selectedCounsellorId, setSelectedCounsellorId] = useState("");
  const [counsellorsLoading, setCounsellorsLoading] = useState(true);
  const [counsellorError, setCounsellorError] = useState("");

  // Voice input states
  const [voiceLanguage, setVoiceLanguage] = useState("en-IN");
  const [listeningFor, setListeningFor] = useState("");
  const [voiceError, setVoiceError] = useState("");

  const recognitionRef = useRef(null);

  // Save active conversations in browser session storage.
  const saveRequests = (requests) => {
    setSavedRequests(requests);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
  };

  // Fetch counsellors belonging to the student's college.
  // Background refreshes do not show the loading screen.
  const fetchCounsellors = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setCounsellorsLoading(true);
    }

    setCounsellorError("");

    try {
      const response = await fetch(`${COUNSELLOR_API}/available`, {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        if (showLoading) {
          setCounsellorError(
            data.message || "Unable to load counsellors."
          );
          setCounsellors([]);
        }
        return;
      }

      const list = Array.isArray(data.counsellors)
        ? data.counsellors
        : [];

      setCounsellors(list);

      // Keep selection only if the counsellor is still accepting requests.
      setSelectedCounsellorId((previous) => {
        const stillAvailable = list.find(
          (item) =>
            String(item.counsellor_id) === String(previous) &&
            Boolean(item.is_available)
        );

        return stillAvailable ? String(previous) : "";
      });

    } catch (error) {
      console.error("Counsellor loading error:", error);

      // Keep the existing list during temporary background errors.
      if (showLoading) {
        setCounsellorError("Unable to connect to the server.");
        setCounsellors([]);
      }
    } finally {
      if (showLoading) {
        setCounsellorsLoading(false);
      }
    }
  }, []);

  // Initial counsellor loading.
  useEffect(() => {
    fetchCounsellors(true);
  }, [fetchCounsellors]);

  // Automatically refresh counsellor status every 10 seconds.
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchCounsellors(false);
    }, 10000);

    return () => {
      clearInterval(intervalId);
    };
  }, [fetchCounsellors]);

  // Voice input for subject, concern and private reply.
  const startListening = (field) => {
    setVoiceError("");

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        "Voice input is not supported in this browser. Please use Chrome or Edge."
      );
      return;
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    const startingText =
      field === "subject"
        ? subject
        : field === "message"
          ? message
          : reply;

    recognition.lang = voiceLanguage;
    recognition.continuous = false;
    recognition.interimResults = true;

    let finalTranscript = "";

    recognition.onstart = () => {
      setListeningFor(field);
    };

    recognition.onresult = (event) => {
      let interimTranscript = "";

      for (let i = 0; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          if (i >= event.resultIndex) {
            finalTranscript += transcript + " ";
          }
        } else {
          interimTranscript += transcript;
        }
      }

      const spokenText = (
        finalTranscript + interimTranscript
      ).trim();

      const updatedText = startingText.trim()
        ? startingText.trim() + " " + spokenText
        : spokenText;

      if (field === "subject") {
        setSubject(updatedText.slice(0, 200));
      } else if (field === "message") {
        setMessage(updatedText.slice(0, 5000));
      } else {
        setReply(updatedText.slice(0, 5000));
      }
    };

    recognition.onerror = (event) => {
      console.error("Voice input error:", event.error);

      if (event.error === "not-allowed") {
        setVoiceError(
          "Microphone permission denied. Please allow microphone access in your browser."
        );
      } else if (event.error === "no-speech") {
        setVoiceError("No speech detected. Please try again.");
      } else if (event.error === "audio-capture") {
        setVoiceError(
          "Microphone not found. Check your microphone connection."
        );
      } else if (event.error !== "aborted") {
        setVoiceError("Voice recognition failed. Please try again.");
      }

      setListeningFor("");
    };

    recognition.onend = () => {
      setListeningFor("");
    };

    try {
      recognition.start();
    } catch (error) {
      console.error("Unable to start voice input:", error);
      setListeningFor("");
      setVoiceError("Unable to start microphone. Please try again.");
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListeningFor("");
  };

  // Reusable microphone button.
  const MicrophoneButton = ({ field }) => {
    const isListening = listeningFor === field;

    return (
      <button
        type="button"
        onClick={() =>
          isListening ? stopListening() : startListening(field)
        }
        title={isListening ? "Stop recording" : "Start voice input"}
        aria-label={isListening ? "Stop recording" : "Start voice input"}
        className={`p-3 rounded-xl transition ${
          isListening
            ? "bg-red-500 hover:bg-red-600 text-white"
            : "bg-purple-100 hover:bg-purple-200 text-purple-700"
        }`}
      >
        {isListening ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="22" />
            <line x1="8" y1="22" x2="16" y2="22" />
          </svg>
        )}
      </button>
    );
  };

  // Clean up microphone when leaving the page.
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  // Remove a resolved conversation from student history.
  const removeRequest = (id) => {
    const updatedRequests = savedRequests.filter(
      (item) => item.public_id !== id
    );

    saveRequests(updatedRequests);

    if (publicId === id) {
      setPublicId("");
      setAccessCode("");
      setConversation(null);
      setReply("");
    }
  };

  // Open an existing private conversation.
  const openConversation = async (id, code) => {
    setNotice("");
    setConversation(null);
    setPublicId(id);
    setAccessCode(code);
    setConversationLoading(true);

    try {
      const response = await fetch(`${API}/conversation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          public_id: id,
          access_code: code,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (
          response.status === 404 &&
          data.message?.includes("closed and no longer available")
        ) {
          const updatedRequests = savedRequests.filter(
            (item) => item.public_id !== id
          );

          saveRequests(updatedRequests);
          setPublicId("");
          setAccessCode("");
          setConversation(null);
          setReply("");

          setNotice(
            "This counselling conversation has been resolved and removed from your history."
          );
          return;
        }

        setNotice(data.message || "Unable to open conversation.");
        return;
      }

      setConversation(data);
    } catch (error) {
      console.error("Conversation loading error:", error);
      setNotice("Unable to connect to the server.");
    } finally {
      setConversationLoading(false);
    }
  };

  // Restore saved conversations when the page opens.
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);

      if (stored) {
        const requests = JSON.parse(stored);

        if (Array.isArray(requests) && requests.length > 0) {
          setSavedRequests(requests);

          const latest = requests[requests.length - 1];

          openConversation(
            latest.public_id,
            latest.access_code
          );
        }
      }
    } catch (error) {
      console.error(
        "Unable to restore counselling requests:",
        error
      );
    }
  }, []);

  // Submit a new anonymous counselling request.
  const submitRequest = async (e) => {
    e.preventDefault();
    setNotice("");

    if (!subject.trim() || !message.trim()) {
      setNotice("Please enter both a subject and message.");
      return;
    }

    if (!selectedCounsellorId) {
      setNotice("Please select a counsellor before submitting.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          subject: subject.trim(),
          message: message.trim(),
          counsellor_id: Number(selectedCounsellorId),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setNotice(data.message || "Unable to submit your request.");

        await fetchCounsellors(false);
        return;
      }

      const newRequest = {
        public_id: data.request.public_id,
        access_code: data.request.access_code,
        subject: subject.trim(),
      };

      const updatedRequests = [
        ...savedRequests.filter(
          (item) => item.public_id !== newRequest.public_id
        ),
        newRequest,
      ];

      saveRequests(updatedRequests);

      setSubject("");
      setMessage("");
      setSelectedCounsellorId("");

      setNotice(
        `Request submitted to ${data.request.counsellor_name || "your selected counsellor"}! Opening your private conversation...`
      );

      await openConversation(
        newRequest.public_id,
        newRequest.access_code
      );

    } catch (error) {
      console.error("Counselling submission error:", error);
      setNotice("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // Refresh the currently open conversation.
  const refreshConversation = async () => {
    try {
      const response = await fetch(`${API}/conversation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          public_id: publicId,
          access_code: accessCode,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setConversation(data);
      } else if (
        response.status === 404 &&
        data.message?.includes("closed and no longer available")
      ) {
        removeRequest(publicId);

        setNotice(
          "This counselling conversation has been resolved and removed from your history."
        );
      } else {
        setNotice(data.message || "Unable to refresh conversation.");
      }
    } catch (error) {
      console.error("Refresh error:", error);
      setNotice("Unable to connect to the server.");
    }
  };

  // Send a private reply.
  const sendReply = async (e) => {
    e.preventDefault();

    if (!reply.trim()) return;

    setConversationLoading(true);
    setNotice("");

    try {
      const response = await fetch(`${API}/conversation/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          public_id: publicId,
          access_code: accessCode,
          message: reply.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setNotice(data.message || "Unable to send message.");
        return;
      }

      setReply("");
      await refreshConversation();

      setNotice("Message sent successfully.");
    } catch (error) {
      console.error("Reply error:", error);
      setNotice("Unable to connect to the server.");
    } finally {
      setConversationLoading(false);
    }
  };

  // Student confirms or rejects resolution proposal.
  const confirmResolution = async (resolved) => {
    setConfirmationLoading(true);
    setNotice("");

    try {
      const response = await fetch(
        `${API}/conversation/confirm-resolution`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            public_id: publicId,
            access_code: accessCode,
            resolved,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setNotice(
          data.message || "Unable to update request status."
        );
        return;
      }

      if (resolved) {
        const resolvedId = publicId;

        const updatedRequests = savedRequests.filter(
          (item) => item.public_id !== resolvedId
        );

        saveRequests(updatedRequests);

        setPublicId("");
        setAccessCode("");
        setConversation(null);
        setReply("");

        setNotice(
          "Thank you for confirming! Your counselling request has been resolved and removed from your history."
        );
      } else {
        await refreshConversation();

        setNotice(
          "Your request has been reopened. Your counsellor can continue helping you."
        );
      }
    } catch (error) {
      console.error("Resolution confirmation error:", error);
      setNotice("Unable to connect to the server.");
    } finally {
      setConfirmationLoading(false);
    }
  };

  const currentStatus = conversation?.request?.status;

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-8">
        <div className="max-w-4xl mx-auto">

          <h1 className="text-3xl font-bold text-purple-700 mb-2">
            Anonymous Counselling 💬
          </h1>

          <p className="text-gray-500 mb-8">
            Share your concerns and communicate privately
            with a college counsellor of your choice.
          </p>

          {notice && (
            <div className="bg-purple-50 text-purple-700 p-4 rounded-xl mb-6">
              {notice}
            </div>
          )}

          {voiceError && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-5 text-sm">
              {voiceError}
            </div>
          )}

          {/* Voice language */}
          <div className="mb-6 flex items-center gap-3 flex-wrap">
            <label className="text-sm font-medium text-gray-600">
              Voice language:
            </label>

            <select
              value={voiceLanguage}
              onChange={(e) => setVoiceLanguage(e.target.value)}
              disabled={Boolean(listeningFor)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
            >
              <option value="en-IN">English</option>
              <option value="hi-IN">Hindi</option>
              <option value="gu-IN">Gujarati</option>
            </select>

            {listeningFor && (
              <span className="text-sm text-purple-600 animate-pulse">
                🎤 Listening...
              </span>
            )}
          </div>

          {/* Previously submitted active requests */}
          {savedRequests.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
              <h2 className="text-xl font-semibold mb-4">
                My Counselling Conversations
              </h2>

              <div className="space-y-3">
                {savedRequests.map((item) => (
                  <button
                    key={item.public_id}
                    type="button"
                    onClick={() =>
                      openConversation(
                        item.public_id,
                        item.access_code
                      )
                    }
                    className={`w-full text-left p-4 rounded-xl border transition ${
                      publicId === item.public_id
                        ? "border-purple-400 bg-purple-50"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <p className="font-semibold text-gray-800">
                      {item.subject}
                    </p>

                    <p className="text-xs text-gray-400 mt-1 break-all">
                      Request ID: {item.public_id}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* New counselling request */}
          <div className="bg-white rounded-2xl shadow-sm p-7 mb-8">
            <h2 className="text-xl font-semibold mb-2">
              Request Personal Counselling
            </h2>

            <p className="text-sm text-gray-500 mb-6">
              Your account identity is not included in the counselling
              request. Avoid including your name, email or student ID
              in your message.
            </p>

            {/* Counsellor selection */}
            <div className="mb-7">
              <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
                <label className="font-semibold text-gray-800">
                  Select a Counsellor
                </label>

                <button
                  type="button"
                  onClick={() => fetchCounsellors(true)}
                  disabled={counsellorsLoading}
                  className="text-sm text-purple-700 hover:text-purple-900 font-semibold disabled:opacity-50"
                >
                  {counsellorsLoading ? "Refreshing..." : "↻ Refresh list"}
                </button>
              </div>

              <p className="text-sm text-gray-500 mb-4">
                You can select an offline counsellor too, provided
                they are accepting new requests.
              </p>

              {counsellorsLoading && (
                <div className="bg-purple-50 rounded-xl p-5 text-purple-700 text-sm">
                  Loading counsellors...
                </div>
              )}

              {!counsellorsLoading && counsellorError && (
                <div className="bg-red-50 text-red-600 rounded-xl p-4 text-sm">
                  {counsellorError}
                </div>
              )}

              {!counsellorsLoading &&
                !counsellorError &&
                counsellors.length === 0 && (
                  <div className="bg-gray-50 rounded-xl p-5 text-gray-600 text-sm">
                    No active counsellors were found for your college.
                  </div>
                )}

              {!counsellorsLoading && counsellors.length > 0 && (
                <div className="space-y-3">
                  {counsellors.map((counsellor) => {
                    const isSelected =
                      String(selectedCounsellorId) ===
                      String(counsellor.counsellor_id);

                    const acceptingRequests =
                      Boolean(counsellor.is_available);

                    const isOnline =
                      Boolean(counsellor.is_online);

                    return (
                      <button
                        key={counsellor.counsellor_id}
                        type="button"
                        disabled={!acceptingRequests}
                        onClick={() =>
                          setSelectedCounsellorId(
                            String(counsellor.counsellor_id)
                          )
                        }
                        className={`w-full text-left border rounded-xl p-4 transition ${
                          !acceptingRequests
                            ? "border-gray-200 bg-gray-50 opacity-70 cursor-not-allowed"
                            : isSelected
                              ? "border-purple-500 bg-purple-50 ring-2 ring-purple-200"
                              : "border-gray-200 hover:border-purple-300 hover:bg-purple-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div>
                            <p className="font-semibold text-gray-800">
                              {counsellor.full_name}
                            </p>

                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              <span
                                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                  isOnline
                                    ? "bg-green-100 text-green-700"
                                    : "bg-gray-200 text-gray-600"
                                }`}
                              >
                                <span className="mr-1">
                                  {isOnline ? "●" : "○"}
                                </span>
                                {isOnline ? "Online" : "Offline"}
                              </span>

                              <span
                                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                  acceptingRequests
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-amber-100 text-amber-700"
                                }`}
                              >
                                {acceptingRequests
                                  ? "Accepting requests"
                                  : "Not accepting requests"}
                              </span>
                            </div>
                          </div>

                          <div>
                            {isSelected ? (
                              <span className="text-purple-700 font-semibold text-sm">
                                ✓ Selected
                              </span>
                            ) : acceptingRequests ? (
                              <span className="text-purple-600 text-sm font-medium">
                                Select
                              </span>
                            ) : (
                              <span className="text-gray-400 text-sm">
                                Unavailable
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {!counsellorsLoading &&
                counsellors.length > 0 &&
                !counsellors.some((item) => item.is_available) && (
                  <p className="text-sm text-amber-700 mt-3">
                    None of the listed counsellors are currently
                    accepting new requests. Please check again later.
                  </p>
                )}
            </div>

            <form onSubmit={submitRequest}>
              <label className="block font-medium mb-2">
                Subject
              </label>

              <div className="relative mb-5">
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  maxLength={200}
                  placeholder="What would you like help with?"
                  className="w-full border border-gray-300 rounded-xl p-3 pr-16 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  required
                />

                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <MicrophoneButton field="subject" />
                </div>
              </div>

              <label className="block font-medium mb-2">
                Describe your concern
              </label>

              <div className="relative">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={5000}
                  rows={6}
                  placeholder="Share what you are experiencing..."
                  className="w-full border border-gray-300 rounded-xl p-4 pr-16 resize-none focus:outline-none focus:ring-2 focus:ring-purple-300"
                  required
                />

                <div className="absolute right-3 bottom-3">
                  <MicrophoneButton field="message" />
                </div>
              </div>

              <p className="text-xs text-gray-400 text-right mt-1 mb-5">
                {message.length}/5000 characters
              </p>

              <button
                type="submit"
                disabled={
                  loading ||
                  !selectedCounsellorId ||
                  counsellorsLoading
                }
                className="bg-purple-600 hover:bg-purple-700 text-white px-7 py-3 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading
                  ? "Submitting..."
                  : "Submit Counselling Request"}
              </button>
            </form>
          </div>

          {/* Private conversation */}
          <div className="bg-white rounded-2xl shadow-sm p-7">
            <h2 className="text-xl font-semibold mb-2">
              Private Conversation
            </h2>

            {conversationLoading && !conversation && (
              <p className="text-gray-500 mt-4">
                Opening conversation...
              </p>
            )}

            {!conversation && !conversationLoading && (
              <p className="text-sm text-gray-500 mt-4">
                {savedRequests.length > 0
                  ? "Select one of your counselling requests above to view its conversation."
                  : "You don't have any active counselling conversations. You can submit a new request above whenever you need support."}
              </p>
            )}

            {conversation && (
              <div className="mt-6 border-t pt-6">

                <div className="flex flex-wrap justify-between gap-3 mb-5">
                  <div>
                    <h3 className="font-bold text-lg">
                      {conversation.request.subject}
                    </h3>

                    <p className="text-sm text-gray-500">
                      Request: {conversation.request.public_id}
                    </p>
                  </div>

                  <span
                    className={`px-4 py-2 rounded-full text-sm font-semibold ${
                      currentStatus === "Awaiting Student Confirmation"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-purple-100 text-purple-700"
                    }`}
                  >
                    {currentStatus}
                  </span>
                </div>

                {/* Student confirmation panel */}
                {currentStatus === "Awaiting Student Confirmation" && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6">
                    <h3 className="font-bold text-amber-900 text-lg mb-2">
                      Your counsellor believes your problem is resolved.
                    </h3>

                    <p className="text-amber-800 text-sm mb-5">
                      Please confirm whether your concern has actually
                      been resolved. You can request further help if needed.
                    </p>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={confirmationLoading}
                        onClick={() => confirmResolution(true)}
                        className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-xl font-semibold disabled:opacity-50"
                      >
                        {confirmationLoading
                          ? "Updating..."
                          : "Yes, my problem is resolved"}
                      </button>

                      <button
                        type="button"
                        disabled={confirmationLoading}
                        onClick={() => confirmResolution(false)}
                        className="bg-white border border-amber-400 text-amber-800 hover:bg-amber-100 px-5 py-3 rounded-xl font-semibold disabled:opacity-50"
                      >
                        No, I still need help
                      </button>
                    </div>
                  </div>
                )}

                {/* Messages */}
                <div className="space-y-4 mb-6">
                  {conversation.messages.map((item, index) => (
                    <div
                      key={item.message_id || index}
                      className={`p-4 rounded-xl max-w-[90%] ${
                        item.sender_type === "Student"
                          ? "bg-purple-100 ml-auto"
                          : "bg-gray-100 mr-auto"
                      }`}
                    >
                      <p className="text-xs font-semibold text-gray-500 mb-2">
                        {item.sender_type === "Student"
                          ? "You"
                          : "Counsellor"}
                      </p>

                      <p className="text-gray-800 whitespace-pre-wrap break-words">
                        {item.message}
                      </p>

                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(item.sent_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Private reply with microphone */}
                <form onSubmit={sendReply}>
                  <div className="relative">
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      rows={3}
                      maxLength={5000}
                      placeholder="Write or speak a private message..."
                      className="w-full border border-gray-300 rounded-xl p-4 pr-16 mb-3 resize-none"
                      required
                    />

                    <div className="absolute right-3 bottom-6">
                      <MicrophoneButton field="reply" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      conversationLoading || confirmationLoading
                    }
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50"
                  >
                    Send Message
                  </button>

                  <button
                    type="button"
                    onClick={refreshConversation}
                    disabled={
                      conversationLoading || confirmationLoading
                    }
                    className="ml-3 text-purple-700 font-semibold"
                  >
                    Refresh
                  </button>
                </form>

              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

export default AnonymousCounselling;
