import { useState, useRef, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

function AIAssistant() {
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! 👋 Welcome to MindCare. How are you feeling today? You can talk about academic pressure, exams, sleep, or anything affecting your everyday well-being."
    }
  ]);

  const [typing, setTyping] = useState(false);

  const [listening, setListening] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState("en-IN");
  const [voiceError, setVoiceError] = useState("");

  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, typing]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  function startListening() {
    setVoiceError("");

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        "Voice input is not supported in this browser. Please use Google Chrome or Microsoft Edge."
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();

      recognitionRef.current = recognition;

      recognition.lang = voiceLanguage;
      recognition.continuous = false;
      recognition.interimResults = true;

      const startingMessage = message.trim();

      recognition.onstart = () => {
        setListening(true);
        setVoiceError("");
      };

      recognition.onresult = (event) => {
        let transcript = "";

        for (
          let i = event.resultIndex;
          i < event.results.length;
          i++
        ) {
          transcript += event.results[i][0].transcript;
        }

        setMessage(
          startingMessage
            ? startingMessage + " " + transcript
            : transcript
        );
      };

      recognition.onerror = (event) => {
        console.error("Voice Recognition Error:", event.error);

        if (event.error === "not-allowed") {
          setVoiceError(
            "Microphone permission was denied. Please allow microphone access in your browser settings."
          );
        } else if (event.error === "no-speech") {
          setVoiceError(
            "No speech was detected. Please try speaking again."
          );
        } else if (event.error === "audio-capture") {
          setVoiceError(
            "No microphone was found. Please check your microphone connection."
          );
        } else if (event.error !== "aborted") {
          setVoiceError(
            "Voice recognition encountered a problem. Please try again."
          );
        }

        setListening(false);
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognition.start();

    } catch (error) {
      console.error("Unable to start microphone:", error);

      setListening(false);
      setVoiceError(
        "Unable to start voice recognition. Please try again."
      );
    }
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  async function handleSend() {
    const text = message.trim();

    if (!text || typing) return;

    if (listening) {
      stopListening();
    }

    const studentMessage = {
      sender: "student",
      text: text
    };

    const history = messages.map((msg) => ({
      sender: msg.sender,
      text: msg.text
    }));

    setMessages((prev) => [...prev, studentMessage]);
    setMessage("");
    setVoiceError("");
    setTyping(true);

    try {
      const response = await fetch(
        `${API_URL}/ai/chat`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: text,
            history: history
          })
        }
      );

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(
          data.message || "Unable to get an AI response."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: data.reply
        }
      ]);

    } catch (error) {
      console.error("AI Assistant Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Sorry, I couldn't connect to the AI assistant right now. Please check that your backend server is running and try again."
        }
      ]);

    } finally {
      setTyping(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">

        <h1 className="text-3xl font-bold text-gray-800">
          AI Well-being Assistant 💬
        </h1>

        <p className="text-gray-500 mt-2">
          A supportive space to explore your thoughts and everyday challenges.
        </p>

        <div className="bg-white rounded-2xl shadow-sm mt-8 overflow-hidden">

          <div className="bg-purple-600 text-white p-5">
            <h2 className="font-bold text-lg">
              MindCare Assistant
            </h2>

            <p className="text-purple-100 text-sm">
              Your well-being support companion
            </p>
          </div>

          <div className="h-[450px] overflow-y-auto p-6 space-y-4">

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.sender === "student"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[75%] p-4 rounded-2xl whitespace-pre-wrap break-words ${
                    msg.sender === "student"
                      ? "bg-purple-600 text-white"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-500 p-4 rounded-2xl">
                  MindCare is typing...
                </div>
              </div>
            )}

            <div ref={chatEndRef} />

          </div>

          <div className="border-t border-gray-100 px-4 pt-4">
            <label className="text-sm font-medium text-gray-600">
              Voice input language
            </label>

            <select
              value={voiceLanguage}
              onChange={(e) => {
                setVoiceLanguage(e.target.value);
                setVoiceError("");
              }}
              disabled={listening || typing}
              className="ml-3 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-purple-300 disabled:bg-gray-50"
            >
              <option value="en-IN">English</option>
              <option value="hi-IN">Hindi</option>
              <option value="gu-IN">Gujarati</option>
            </select>
          </div>

          {listening && (
            <div className="px-4 pt-3">
              <p className="text-sm text-purple-600 font-medium animate-pulse">
                🎤 Listening... Speak now. Press the microphone again to stop.
              </p>
            </div>
          )}

          {voiceError && (
            <div className="px-4 pt-3">
              <p className="text-sm text-red-500">
                {voiceError}
              </p>
            </div>
          )}

          <div className="border-t p-4 flex gap-3 items-center">

            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSend();
                }
              }}
              placeholder="Type or speak your message..."
              disabled={typing}
              className="flex-1 min-w-0 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-300 disabled:bg-gray-50"
            />

            <button
              type="button"
              onClick={
                listening
                  ? stopListening
                  : startListening
              }
              disabled={typing}
              title={
                listening
                  ? "Stop recording"
                  : "Start voice input"
              }
              aria-label={
                listening
                  ? "Stop voice recording"
                  : "Start voice recording"
              }
              className={`p-3 rounded-xl transition-colors disabled:opacity-50 ${
                listening
                  ? "bg-red-500 hover:bg-red-600 text-white"
                  : "bg-purple-100 hover:bg-purple-200 text-purple-700"
              }`}
            >
              {listening ? (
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

            <button
              onClick={handleSend}
              disabled={!message.trim() || typing}
              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-semibold"
            >
              {typing ? "Sending..." : "Send"}
            </button>

          </div>
        </div>

        <p className="text-xs text-gray-400 mt-4">
          MindCare provides general well-being suggestions and is not a
          substitute for professional mental health support. For serious
          concerns, speak with a trusted adult or qualified professional.
        </p>

      </main>
    </div>
  );
}

export default AIAssistant;