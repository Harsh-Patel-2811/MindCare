
import { useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import { API_URL } from "../../api";

function StressAssessment() {
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [stressLevel, setStressLevel] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const questions = [
    {
      question: "How often do you feel overwhelmed by your academic workload?",
      options: ["Never", "Sometimes", "Often", "Very often"],
    },
    {
      question: "How difficult is it for you to manage your study time?",
      options: ["Very easy", "Easy", "Difficult", "Very difficult"],
    },
    {
      question: "How often do you feel pressure about exams or assignments?",
      options: ["Never", "Sometimes", "Often", "Very often"],
    },
    {
      question: "How often do you feel that you have enough time to rest?",
      options: ["Always", "Usually", "Sometimes", "Rarely"],
    },
    {
      question: "How would you describe your overall well-being recently?",
      options: ["Very good", "Good", "Okay", "Not very good"],
    },
  ];

  async function submitAssessment() {
    if (submitting) return;

    setSubmitting(true);

    try {
      const response = await fetch(
        `${API_URL}/stress/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            workload_level: answers[0],
            time_management: answers[1],
            exam_pressure: answers[2],
            rest_satisfaction: answers[3],
            overall_wellbeing: answers[4],
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Assessment submission failed");
      }

      setStressLevel(data.stress_level);
      setCompleted(true);

    } catch (error) {
      console.error("Assessment error:", error);
      alert(error.message || "Unable to connect to the backend.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleNext() {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      submitAssessment();
    }
  }

  function handlePrevious() {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  }

  function handleAnswer(option) {
    setAnswers({
      ...answers,
      [currentQuestion]: option,
    });
  }

  function resetAssessment() {
    setStarted(false);
    setCompleted(false);
    setCurrentQuestion(0);
    setAnswers({});
    setStressLevel("");
  }

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">

        <h1 className="text-3xl font-bold text-gray-800">
          Stress Assessment 📊
        </h1>

        <p className="text-gray-500 mt-2">
          Understand your current well-being through a few simple questions.
        </p>

        <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">

          {!started ? (
            <>
              <h2 className="text-xl font-bold text-gray-800">
                Your well-being matters.
              </h2>

              <p className="text-gray-500 mt-3">
                Answer five questions about your academic workload,
                study pressure and daily well-being.
              </p>

              <button
                onClick={() => setStarted(true)}
                className="mt-6 bg-purple-600 text-white px-6 py-3 rounded-xl hover:bg-purple-700"
              >
                Start Assessment
              </button>
            </>
          ) : completed ? (
            <div className="text-center py-8">

              <div className="text-5xl mb-4">💜</div>

              <h2 className="text-2xl font-bold text-gray-800">
                Assessment Completed!
              </h2>

              <p className="text-gray-500 mt-3">
                Thank you for completing your stress assessment.
                Your responses have been saved successfully.
              </p>

              <div className="mt-6 p-5 bg-purple-50 rounded-xl">
                <p className="text-gray-600 font-medium">
                  Your Well-being Indicator
                </p>

                <h3 className="text-2xl font-bold text-purple-700 mt-2">
                  {stressLevel} Stress
                </h3>

                <p className="text-sm text-gray-500 mt-2">
                  This is a simple self-assessment indicator,
                  not a medical diagnosis.
                </p>
              </div>

              <Link
                to="/recommendations"
                className="inline-flex items-center justify-center gap-2 mt-7 w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white px-7 py-3 rounded-xl font-semibold transition"
              >
                ✨ View My Recommendations
              </Link>

              <div>
                <button
                  onClick={resetAssessment}
                  className="mt-4 text-purple-700 hover:text-purple-900 font-semibold"
                >
                  Back to Start
                </button>
              </div>

            </div>
          ) : (
            <>
              <p className="text-sm text-purple-600 font-semibold mb-4">
                Question {currentQuestion + 1} of {questions.length}
              </p>

              <div className="w-full bg-gray-100 rounded-full h-2 mb-8">
                <div
                  className="bg-purple-600 h-2 rounded-full"
                  style={{
                    width: `${((currentQuestion + 1) / questions.length) * 100}%`,
                  }}
                ></div>
              </div>

              <h2 className="text-xl font-bold text-gray-800 mb-6">
                {questions[currentQuestion].question}
              </h2>

              <div className="space-y-3">
                {questions[currentQuestion].options.map((option) => (
                  <button
                    key={option}
                    onClick={() => handleAnswer(option)}
                    className={`w-full text-left p-4 rounded-xl border-2 ${
                      answers[currentQuestion] === option
                        ? "border-purple-600 bg-purple-50"
                        : "border-gray-200 hover:border-purple-300"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              <div className="flex justify-between mt-8">
                <button
                  onClick={handlePrevious}
                  disabled={currentQuestion === 0 || submitting}
                  className="px-5 py-3 rounded-xl border border-gray-300 disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  onClick={handleNext}
                  disabled={!answers[currentQuestion] || submitting}
                  className="px-5 py-3 rounded-xl bg-purple-600 text-white disabled:opacity-40"
                >
                  {submitting
                    ? "Submitting..."
                    : currentQuestion === questions.length - 1
                    ? "Finish"
                    : "Next"}
                </button>
              </div>
            </>
          )}

        </div>
      </main>
    </div>
  );
}

export default StressAssessment;
