
import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Sidebar from "../../components/Sidebar";

function Relaxation() {
  const [searchParams] = useSearchParams();

  const [activeActivity, setActiveActivity] = useState("");
  const [reflection, setReflection] = useState("");

  // Reflection history
  const [reflectionHistory, setReflectionHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("mindcare_reflections");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Breathing states
  const [breathingStarted, setBreathingStarted] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState("Ready");
  const [breathingSeconds, setBreathingSeconds] = useState(0);

  // Meditation states
  const [meditationDuration, setMeditationDuration] = useState(300);
  const [meditationRemaining, setMeditationRemaining] = useState(300);
  const [meditationRunning, setMeditationRunning] = useState(false);
  const [meditationCompleted, setMeditationCompleted] = useState(false);

  // Positive reflection prompts
  const reflectionPrompts = [
    "What is one thing that made you happy today?",
    "What is something new you learned recently?",
    "Who is someone you appreciate, and why?",
    "What is one small achievement you are proud of?",
    "What is something you are looking forward to?",
    "What is one thing that helped you through a difficult moment?",
    "Describe a moment today that you would like to remember.",
  ];

  const dailyReflectionPrompt =
    reflectionPrompts[new Date().getDate() % reflectionPrompts.length];

  // Calming sounds states
  const [selectedSound, setSelectedSound] = useState("rain");
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [soundVolume, setSoundVolume] = useState(50);
  const [soundError, setSoundError] = useState("");

  // Nature relaxation states
  const [natureIndex, setNatureIndex] = useState(0);
  const [natureAutoPlay, setNatureAutoPlay] = useState(false);

  const activityRef = useRef(null);
  const breathingIntervalRef = useRef(null);
  const audioRef = useRef(null);

  // Calming sounds
  const sounds = [
    {
      id: "rain",
      title: "Gentle Rain",
      emoji: "🌧️",
      description: "Listen to the peaceful sound of rainfall.",
      src: "https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-RainDEPO.mp3",
    },
    {
      id: "ocean",
      title: "Ocean Waves",
      emoji: "🌊",
      description: "Enjoy the calming sound of ocean waves.",
      src: "https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-OceanOlympicNP.mp3",
    },
    {
      id: "forest",
      title: "Forest Stream",
      emoji: "🌳",
      description: "Listen to flowing water in a natural setting.",
      src: "https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-StreamMUWO.mp3",
    },
    {
      id: "birds",
      title: "Forest Birds",
      emoji: "🐦",
      description: "Enjoy the sounds of birds in nature.",
      src: "https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-CommonRavenGRTE.mp3",
    },
  ];

  const currentSound =
    sounds.find((sound) => sound.id === selectedSound) || sounds[0];

  // Nature slideshow scenes
  const natureScenes = [
    {
      title: "Peaceful Forest",
      description:
        "Take a moment to appreciate the beauty and calm of a green forest.",
      emoji: "🌳",
      image:
        "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200",
    },
    {
      title: "Beautiful Mountains",
      description:
        "Imagine enjoying the peaceful view of mountains and fresh surroundings.",
      emoji: "⛰️",
      image:
        "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200",
    },
    {
      title: "Golden Sunrise",
      description:
        "Enjoy a quiet moment while watching the beautiful colours of sunrise.",
      emoji: "🌅",
      image:
        "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200",
    },
    {
      title: "Beautiful Nature",
      description:
        "Take a break and appreciate the peaceful beauty of nature.",
      emoji: "🌿",
      image:
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200",
    },
  ];

  const currentNatureScene = natureScenes[natureIndex];

  // Activities
  const activities = [
    {
      id: "breathing",
      emoji: "🌬️",
      title: "Breathing Exercise",
      description:
        "Explore gentle breathing activities to help you pause and relax.",
      category: "Breathing",
    },
    {
      id: "meditation",
      emoji: "🧘",
      title: "Meditation",
      description:
        "Discover simple mindfulness activities and quiet moments.",
      category: "Mindfulness",
    },
    {
      id: "sounds",
      emoji: "🎵",
      title: "Calming Sounds",
      description:
        "Explore peaceful sounds for a quiet study break.",
      category: "Audio",
    },
    {
      id: "break",
      emoji: "🚶",
      title: "Study Break",
      description:
        "Explore short activities to take a refreshing break from studying.",
      category: "Break Time",
    },
    {
      id: "nature",
      emoji: "🌳",
      title: "Nature Relaxation",
      description:
        "Explore peaceful nature-inspired relaxation activities.",
      category: "Relaxation",
    },
    {
      id: "reflection",
      emoji: "📖",
      title: "Positive Reflections",
      description:
        "Take a moment to reflect on something positive from your day.",
      category: "Reflection",
    },
  ];

  // Activity instructions
  const activityDetails = {
    breathing: {
      title: "Gentle Breathing 🌬️",
      instructions: [
        "Find a comfortable sitting position.",
        "Breathe in gently and naturally.",
        "Breathe out slowly without forcing it.",
        "Continue at a comfortable pace for a few moments.",
      ],
      note:
        "There is no need to hold your breath or follow a strict rhythm. Return to normal breathing whenever you wish.",
    },

    meditation: {
      title: "Guided Meditation 🧘",
      instructions: [
        "Choose a comfortable sitting position.",
        "Allow your attention to settle on the present moment.",
        "Notice the sounds around you without judging them.",
        "If your thoughts wander, gently return your attention to the present.",
      ],
      note:
        "There is no perfect way to meditate. You can pause or stop whenever you feel uncomfortable.",
    },

    sounds: {
      title: "Calming Sounds 🎵",
      instructions: [
        "Choose a sound that you enjoy.",
        "Keep the volume at a comfortable level.",
        "Listen while taking a quiet break.",
        "Pause whenever you wish.",
      ],
      note:
        "Audio recordings are streamed from the US National Park Service. An internet connection is required.",
    },

    break: {
      title: "Refreshing Study Break 🚶",
      instructions: [
        "Step away from your study desk for a moment.",
        "Stretch gently if comfortable.",
        "Drink some water.",
        "Look away from your screen and rest your attention.",
      ],
      note:
        "Choose activities that feel comfortable and suitable for you.",
    },

    nature: {
      title: "Nature Relaxation 🌳",
      instructions: [
        "Look at a tree, plant or the sky if possible.",
        "Notice the colours and details around you.",
        "Listen to the natural sounds nearby.",
        "Take a quiet moment to appreciate your surroundings.",
      ],
      note:
        "You can also explore nature photographs if going outdoors isn't possible.",
    },

    reflection: {
      title: "Positive Reflection 📖",
      instructions: [
        "Think about one thing that went well today.",
        "Remember something you learned.",
        "Think of someone who supported you.",
        "Write down one thing you would like to appreciate about today.",
      ],
      note:
        "Your reflections are stored locally in this browser. They are not saved to the MindCare database.",
    },
  };

  // Meditation prompts
  const meditationPrompts = [
    "Welcome. Take a comfortable position and allow yourself a quiet moment.",
    "Notice the natural rhythm of your breathing.",
    "Bring your attention gently to the present moment.",
    "Notice the sounds around you without needing to change anything.",
    "Allow your thoughts to come and go. Gently return your attention.",
    "Relax your shoulders and settle comfortably.",
    "Notice how you are feeling right now, without judging yourself.",
    "Take a moment to appreciate this pause in your day.",
    "Continue resting your attention in the present moment.",
    "As the session comes to an end, gently notice your surroundings.",
  ];

  // Save reflection history in browser storage
  useEffect(() => {
    try {
      localStorage.setItem(
        "mindcare_reflections",
        JSON.stringify(reflectionHistory)
      );
    } catch {
      console.error("Unable to save reflections in browser storage.");
    }
  }, [reflectionHistory]);

  // Breathing timer
  useEffect(() => {
    if (!breathingStarted) return;

    breathingIntervalRef.current = setInterval(() => {
      setBreathingSeconds((previous) => previous + 1);
    }, 1000);

    return () => {
      clearInterval(breathingIntervalRef.current);
    };
  }, [breathingStarted]);

  // Breathing animation
  useEffect(() => {
    if (!breathingStarted) return;

    const phases = [
      { label: "Breathe In", duration: 4000 },
      { label: "Breathe Out", duration: 4000 },
    ];

    let phaseIndex = 0;
    let timeout;

    setBreathingPhase(phases[0].label);

    function nextPhase() {
      phaseIndex = (phaseIndex + 1) % phases.length;
      setBreathingPhase(phases[phaseIndex].label);

      timeout = setTimeout(
        nextPhase,
        phases[phaseIndex].duration
      );
    }

    timeout = setTimeout(nextPhase, phases[0].duration);

    return () => clearTimeout(timeout);
  }, [breathingStarted]);

  // Meditation countdown
  useEffect(() => {
    if (!meditationRunning) return;

    if (meditationRemaining <= 0) {
      setMeditationRunning(false);
      setMeditationCompleted(true);
      return;
    }

    const timeout = setTimeout(() => {
      setMeditationRemaining((previous) =>
        Math.max(0, previous - 1)
      );
    }, 1000);

    return () => clearTimeout(timeout);
  }, [meditationRunning, meditationRemaining]);

  // Set audio volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = soundVolume / 100;
    }
  }, [soundVolume]);

  // Nature slideshow automatic playback
  useEffect(() => {
    if (!natureAutoPlay || activeActivity !== "nature") {
      return;
    }

    const interval = setInterval(() => {
      setNatureIndex((previous) =>
        (previous + 1) % natureScenes.length
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [natureAutoPlay, activeActivity, natureScenes.length]);

  // Automatically open activity from URL
  useEffect(() => {
    const requestedActivity = searchParams.get("activity");

    if (requestedActivity && activityDetails[requestedActivity]) {
      setActiveActivity(requestedActivity);
    }
  }, [searchParams]);

  // Scroll to selected activity
  useEffect(() => {
    if (activeActivity && activityRef.current) {
      activityRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [activeActivity]);

  // Breathing functions
  function startBreathing() {
    setBreathingStarted(true);
  }

  function pauseBreathing() {
    setBreathingStarted(false);
    setBreathingPhase("Paused");
  }

  function resetBreathing() {
    setBreathingStarted(false);
    setBreathingSeconds(0);
    setBreathingPhase("Ready");
  }

  // Format timer
  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  }

  // Meditation functions
  function startMeditation() {
    if (meditationRemaining <= 0) {
      setMeditationRemaining(meditationDuration);
    }

    setMeditationCompleted(false);
    setMeditationRunning(true);
  }

  function pauseMeditation() {
    setMeditationRunning(false);
  }

  function resetMeditation() {
    setMeditationRunning(false);
    setMeditationRemaining(meditationDuration);
    setMeditationCompleted(false);
  }

  function changeMeditationDuration(duration) {
    if (meditationRunning) return;

    setMeditationDuration(duration);
    setMeditationRemaining(duration);
    setMeditationCompleted(false);
  }

  // Audio functions
  async function playSound() {
    if (!audioRef.current) return;

    setSoundError("");

    try {
      await audioRef.current.play();
      setSoundPlaying(true);
    } catch {
      setSoundPlaying(false);
      setSoundError(
        "Unable to play this sound. Please check your internet connection and try again."
      );
    }
  }

  function pauseSound() {
    if (!audioRef.current) return;

    audioRef.current.pause();
    setSoundPlaying(false);
  }

  function changeSound(soundId) {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    setSoundPlaying(false);
    setSoundError("");
    setSelectedSound(soundId);
  }

  function handleAudioError() {
    setSoundPlaying(false);
    setSoundError(
      "This recording could not be loaded. Please try another sound or check your internet connection."
    );
  }

  // Save reflection
  function saveReflection() {
    if (!reflection.trim()) return;

    const newReflection = {
      id: Date.now(),
      text: reflection.trim(),
      timestamp: new Date().toISOString(),
    };

    setReflectionHistory((previous) => [
      newReflection,
      ...previous,
    ]);

    setReflection("");
  }

  // Delete individual reflection
  function deleteReflection(id) {
    setReflectionHistory((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  // Nature slideshow functions
  function previousNatureScene() {
    setNatureIndex((previous) =>
      (previous - 1 + natureScenes.length) % natureScenes.length
    );
  }

  function nextNatureScene() {
    setNatureIndex((previous) =>
      (previous + 1) % natureScenes.length
    );
  }

  // Meditation calculations
  const meditationElapsed = meditationDuration - meditationRemaining;

  const meditationPromptIndex = Math.min(
    meditationPrompts.length - 1,
    Math.floor(meditationElapsed / 20)
  );

  const meditationProgress =
    ((meditationDuration - meditationRemaining) /
      meditationDuration) *
    100;

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">

        <h1 className="text-3xl font-bold text-gray-800">
          Relaxation Centre 🧘
        </h1>

        <p className="text-gray-500 mt-2">
          Take a break, relax your mind and explore simple well-being activities.
        </p>

        {/* WELCOME BANNER */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-500 text-white p-8 rounded-2xl mt-8">
          <div className="text-4xl mb-4">🌿</div>

          <h2 className="text-2xl font-bold">
            Take a Moment for Yourself
          </h2>

          <p className="text-purple-100 mt-3 max-w-2xl">
            You don't have to be productive every moment. A short break can
            help you reset and return to your activities with a clearer mind.
          </p>
        </div>

        {/* ACTIVITY CARDS */}
        <h2 className="text-2xl font-bold text-gray-800 mt-10 mb-5">
          Explore Activities
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition flex flex-col h-full"
            >
              <div className="text-4xl mb-4">
                {activity.emoji}
              </div>

              <h3 className="text-lg font-bold text-gray-800">
                {activity.title}
              </h3>

              <p className="text-gray-500 text-sm mt-2">
                {activity.description}
              </p>

              <span className="inline-block mt-4 bg-purple-50 text-purple-700 px-3 py-1 rounded-lg text-sm self-start">
                {activity.category}
              </span>

              <button
                onClick={() => setActiveActivity(activity.id)}
                className="block w-full mt-auto bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-semibold transition"
              >
                Explore Activity
              </button>
            </div>
          ))}
        </div>

        {/* SELECTED ACTIVITY */}
        {activeActivity && (
          <div
            ref={activityRef}
            className="bg-white rounded-2xl shadow-sm p-8 mt-10 scroll-mt-8"
          >
            <div className="flex justify-between items-center gap-4">
              <h2 className="text-2xl font-bold text-gray-800">
                {activityDetails[activeActivity].title}
              </h2>

              <button
                onClick={() => {
                  setActiveActivity("");

                  if (activeActivity === "breathing") {
                    resetBreathing();
                  }

                  if (activeActivity === "meditation") {
                    resetMeditation();
                  }

                  if (activeActivity === "sounds") {
                    pauseSound();
                  }

                  if (activeActivity === "nature") {
                    setNatureAutoPlay(false);
                  }
                }}
                className="text-gray-500 hover:text-purple-600 font-semibold"
              >
                Close ✕
              </button>
            </div>

            {/* BREATHING EXERCISE */}
            {activeActivity === "breathing" && (
              <div className="mt-8 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-8 text-center">

                <h3 className="text-xl font-bold text-gray-800">
                  Follow Your Breathing
                </h3>

                <p className="text-gray-500 mt-2">
                  Follow the circle gently. There is no need to force your breathing.
                </p>

                <div className="flex justify-center items-center py-12">
                  <div
                    className={`w-44 h-44 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center shadow-xl ${
                      breathingStarted
                        ? breathingPhase === "Breathe In"
                          ? "scale-110"
                          : "scale-90"
                        : "scale-100"
                    }`}
                    style={{
                      transition: "transform 4s ease-in-out",
                    }}
                  >
                    <div className="w-32 h-32 rounded-full bg-white/20 flex items-center justify-center">
                      <span className="text-white font-bold text-lg">
                        {breathingPhase}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-2xl font-bold text-purple-700">
                  {formatTime(breathingSeconds)}
                </p>

                <p className="text-gray-500 text-sm mt-1">
                  Session time
                </p>

                <div className="flex flex-wrap justify-center gap-3 mt-7">
                  {!breathingStarted ? (
                    <button
                      onClick={startBreathing}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-7 py-3 rounded-xl font-semibold"
                    >
                      {breathingSeconds > 0 ? "Resume" : "Start"}
                    </button>
                  ) : (
                    <button
                      onClick={pauseBreathing}
                      className="bg-orange-500 hover:bg-orange-600 text-white px-7 py-3 rounded-xl font-semibold"
                    >
                      Pause
                    </button>
                  )}

                  <button
                    onClick={resetBreathing}
                    className="bg-white border border-purple-200 text-purple-700 px-7 py-3 rounded-xl font-semibold hover:bg-purple-50"
                  >
                    Restart
                  </button>
                </div>

                <p className="text-gray-500 text-sm mt-6">
                  If you feel uncomfortable or lightheaded, stop and return to normal breathing.
                </p>
              </div>
            )}

            {/* GUIDED MEDITATION */}
            {activeActivity === "meditation" && (
              <div className="mt-8 bg-gradient-to-br from-green-50 via-teal-50 to-purple-50 rounded-2xl p-6 md:p-8 text-center">

                <h3 className="text-xl font-bold text-gray-800">
                  Your Mindfulness Session
                </h3>

                <p className="text-gray-500 mt-2">
                  Choose a comfortable session and follow the gentle prompts.
                </p>

                <div className="mt-7">
                  <p className="text-sm font-semibold text-gray-600 mb-3">
                    Choose Session Duration
                  </p>

                  <div className="flex flex-wrap justify-center gap-3">
                    {[
                      { label: "2 Minutes", value: 120 },
                      { label: "5 Minutes", value: 300 },
                      { label: "10 Minutes", value: 600 },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() =>
                          changeMeditationDuration(option.value)
                        }
                        disabled={meditationRunning}
                        className={`px-5 py-3 rounded-xl font-semibold transition ${
                          meditationDuration === option.value
                            ? "bg-green-600 text-white shadow-md"
                            : "bg-white text-gray-700 border border-green-100 hover:bg-green-50"
                        } disabled:opacity-50`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-center items-center py-10">
                  <div
                    className={`w-48 h-48 rounded-full bg-gradient-to-br from-green-400 to-teal-500 shadow-xl flex items-center justify-center ${
                      meditationRunning ? "animate-pulse" : ""
                    }`}
                  >
                    <div className="w-36 h-36 rounded-full bg-white/20 flex flex-col items-center justify-center">
                      <span className="text-4xl">🧘</span>
                      <span className="text-white font-semibold text-sm mt-2">
                        {meditationCompleted
                          ? "Completed"
                          : meditationRunning
                          ? "Be Present"
                          : "Be Still"}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-4xl font-bold text-green-700 tabular-nums">
                  {formatTime(meditationRemaining)}
                </p>

                <p className="text-gray-500 text-sm mt-2">
                  Time remaining
                </p>

                <div className="max-w-md mx-auto mt-5">
                  <div className="w-full bg-white rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-green-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${meditationProgress}%` }}
                    />
                  </div>

                  <p className="text-xs text-gray-500 mt-2">
                    {Math.round(meditationProgress)}% completed
                  </p>
                </div>

                <div className="bg-white/80 rounded-2xl p-6 mt-7 max-w-2xl mx-auto min-h-28 flex items-center justify-center">
                  {meditationCompleted ? (
                    <p className="text-green-700 font-semibold text-lg">
                      🌿 Your meditation session is complete. Take a moment before returning to your day.
                    </p>
                  ) : (
                    <p className="text-gray-700 text-lg leading-relaxed">
                      {meditationRunning
                        ? meditationPrompts[meditationPromptIndex]
                        : "When you're ready, begin your mindfulness session. There is no need to rush."}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap justify-center gap-3 mt-7">
                  {!meditationRunning ? (
                    <button
                      onClick={startMeditation}
                      className="bg-green-600 hover:bg-green-700 text-white px-7 py-3 rounded-xl font-semibold transition"
                    >
                      {meditationCompleted
                        ? "Start Again"
                        : meditationRemaining < meditationDuration
                        ? "Resume"
                        : "Start Meditation"}
                    </button>
                  ) : (
                    <button
                      onClick={pauseMeditation}
                      className="bg-orange-500 hover:bg-orange-600 text-white px-7 py-3 rounded-xl font-semibold transition"
                    >
                      Pause
                    </button>
                  )}

                  <button
                    onClick={resetMeditation}
                    className="bg-white border border-green-200 text-green-700 px-7 py-3 rounded-xl font-semibold hover:bg-green-50 transition"
                  >
                    Restart
                  </button>
                </div>

                <p className="text-gray-500 text-sm mt-6">
                  You can pause or stop whenever you wish. Simply find a comfortable pace.
                </p>
              </div>
            )}

            {/* CALMING SOUNDS PLAYER */}
            {activeActivity === "sounds" && (
              <div className="mt-8 bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 rounded-2xl p-6 md:p-8">

                <div className="text-center">
                  <div className="text-5xl mb-3">🎧</div>

                  <h3 className="text-xl font-bold text-gray-800">
                    Your Calming Sound Player
                  </h3>

                  <p className="text-gray-500 mt-2">
                    Choose a sound and enjoy a peaceful listening break.
                  </p>
                </div>

                <audio
                  ref={audioRef}
                  src={currentSound.src}
                  loop
                  preload="none"
                  onPlay={() => setSoundPlaying(true)}
                  onPause={() => setSoundPlaying(false)}
                  onError={handleAudioError}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                  {sounds.map((sound) => (
                    <button
                      key={sound.id}
                      onClick={() => changeSound(sound.id)}
                      className={`text-left p-5 rounded-2xl border-2 transition ${
                        selectedSound === sound.id
                          ? "border-purple-500 bg-white shadow-md"
                          : "border-transparent bg-white/70 hover:border-purple-200"
                      }`}
                    >
                      <span className="text-3xl">
                        {sound.emoji}
                      </span>

                      <h4 className="font-bold text-gray-800 mt-3">
                        {sound.title}
                      </h4>

                      <p className="text-sm text-gray-500 mt-1">
                        {sound.description}
                      </p>

                      {selectedSound === sound.id && (
                        <span className="text-xs text-purple-700 font-semibold mt-3 inline-block">
                          SELECTED
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="bg-white rounded-2xl p-6 mt-7 text-center shadow-sm">
                  <p className="text-sm text-gray-500">
                    NOW SELECTED
                  </p>

                  <h4 className="text-xl font-bold text-gray-800 mt-2">
                    {currentSound.emoji} {currentSound.title}
                  </h4>

                  <div className="flex justify-center gap-3 mt-6">
                    {!soundPlaying ? (
                      <button
                        onClick={playSound}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-semibold transition"
                      >
                        ▶ Play
                      </button>
                    ) : (
                      <button
                        onClick={pauseSound}
                        className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-xl font-semibold transition"
                      >
                        ⏸ Pause
                      </button>
                    )}
                  </div>

                  <div className="max-w-sm mx-auto mt-7">
                    <div className="flex justify-between items-center mb-2">
                      <label
                        htmlFor="sound-volume"
                        className="text-sm font-semibold text-gray-600"
                      >
                        🔊 Volume
                      </label>

                      <span className="text-sm text-purple-700 font-semibold">
                        {soundVolume}%
                      </span>
                    </div>

                    <input
                      id="sound-volume"
                      type="range"
                      min="0"
                      max="100"
                      value={soundVolume}
                      onChange={(e) =>
                        setSoundVolume(Number(e.target.value))
                      }
                      className="w-full accent-purple-600"
                    />
                  </div>

                  {soundError && (
                    <p className="text-red-600 bg-red-50 rounded-xl p-3 mt-5 text-sm">
                      {soundError}
                    </p>
                  )}

                  <p className="text-xs text-gray-400 mt-6">
                    An internet connection is required to stream these recordings.
                  </p>
                </div>
              </div>
            )}

            {/* NATURE RELAXATION */}
            {activeActivity === "nature" && (
              <div className="mt-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 md:p-8">

                <div className="text-center">
                  <div className="text-5xl mb-3">🌿</div>

                  <h3 className="text-2xl font-bold text-gray-800">
                    Explore Nature
                  </h3>

                  <p className="text-gray-500 mt-2">
                    Take a peaceful visual journey through beautiful natural places.
                  </p>
                </div>

                <div className="mt-8 overflow-hidden rounded-2xl shadow-lg relative bg-green-100">

                  <img
                    key={currentNatureScene.image}
                    src={currentNatureScene.image}
                    alt={currentNatureScene.title}
                    className="w-full h-64 md:h-96 object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />

                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                    <h4 className="text-white text-2xl font-bold">
                      {currentNatureScene.emoji} {currentNatureScene.title}
                    </h4>

                    <p className="text-white/90 mt-2">
                      {currentNatureScene.description}
                    </p>
                  </div>
                </div>

                <div className="text-center mt-5">
                  <p className="text-gray-600 font-semibold">
                    Scene {natureIndex + 1} of {natureScenes.length}
                  </p>

                  <div className="flex justify-center gap-2 mt-3">
                    {natureScenes.map((scene, index) => (
                      <button
                        key={scene.title}
                        onClick={() => setNatureIndex(index)}
                        aria-label={`View ${scene.title}`}
                        className={`w-3 h-3 rounded-full transition ${
                          natureIndex === index
                            ? "bg-green-600 scale-125"
                            : "bg-green-200 hover:bg-green-400"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3 mt-6">

                  <button
                    onClick={previousNatureScene}
                    className="bg-white border border-green-200 text-green-700 px-6 py-3 rounded-xl font-semibold hover:bg-green-50"
                  >
                    ← Previous
                  </button>

                  <button
                    onClick={nextNatureScene}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold"
                  >
                    Next →
                  </button>

                </div>

                <div className="text-center mt-6">

                  <button
                    onClick={() =>
                      setNatureAutoPlay((previous) => !previous)
                    }
                    className={`px-7 py-3 rounded-xl font-semibold transition ${
                      natureAutoPlay
                        ? "bg-orange-500 hover:bg-orange-600 text-white"
                        : "bg-purple-600 hover:bg-purple-700 text-white"
                    }`}
                  >
                    {natureAutoPlay
                      ? "⏸ Stop Slideshow"
                      : "▶ Start Automatic Slideshow"}
                  </button>

                  <p className="text-sm text-gray-500 mt-3">
                    Each scene changes automatically every 5 seconds.
                  </p>

                </div>

                <div className="bg-white rounded-2xl p-6 mt-8 text-center shadow-sm">

                  <div className="text-3xl mb-3">💚</div>

                  <h4 className="font-bold text-gray-800">
                    A Moment of Appreciation
                  </h4>

                  <p className="text-gray-600 mt-2">
                    What is one thing about nature that makes you feel peaceful or curious?
                  </p>

                  <p className="text-green-700 font-semibold mt-4">
                    Take your time and enjoy the moment.
                  </p>

                </div>

              </div>
            )}

            {/* ACTIVITY INSTRUCTIONS */}
            <h3 className="font-semibold text-gray-700 mt-7 mb-4">
              Follow these simple steps:
            </h3>

            <div className="space-y-4">
              {activityDetails[activeActivity].instructions.map(
                (instruction, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 bg-purple-50 p-4 rounded-xl"
                  >
                    <span className="bg-purple-600 text-white w-7 h-7 rounded-full flex items-center justify-center text-sm shrink-0">
                      {index + 1}
                    </span>

                    <p className="text-gray-700">
                      {instruction}
                    </p>
                  </div>
                )
              )}
            </div>

            <div className="bg-green-50 p-5 rounded-xl mt-6">
              <p className="text-green-800 text-sm">
                {activityDetails[activeActivity].note}
              </p>
            </div>

            {/* POSITIVE REFLECTION */}
            {activeActivity === "reflection" && (
              <div className="mt-8">

                {/* Daily prompt */}
                <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-2xl p-6 mb-6">

                  <div className="text-3xl mb-3">💜</div>

                  <h3 className="text-lg font-bold text-purple-800">
                    Today's Reflection Prompt
                  </h3>

                  <p className="text-gray-700 mt-3 leading-relaxed">
                    {dailyReflectionPrompt}
                  </p>

                </div>

                {/* Write reflection */}
                <div className="bg-white border border-purple-100 rounded-2xl p-6">

                  <h3 className="font-bold text-gray-800 text-lg">
                    Write Your Reflection ✍️
                  </h3>

                  <p className="text-gray-500 text-sm mt-2">
                    Write freely. Even a small positive moment is worth remembering.
                  </p>

                  <textarea
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    placeholder="Write your thoughts here..."
                    rows={5}
                    maxLength={1000}
                    className="w-full border border-gray-200 rounded-xl p-4 mt-5 outline-none focus:ring-2 focus:ring-purple-300 resize-none"
                  />

                  <div className="flex flex-wrap justify-between items-center gap-3 mt-2">

                    <span className="text-xs text-gray-400">
                      {reflection.length}/1000 characters
                    </span>

                    <button
                      onClick={saveReflection}
                      disabled={!reflection.trim()}
                      className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-semibold transition"
                    >
                      💾 Save Reflection
                    </button>

                  </div>

                </div>

                {/* Reflection history */}
                <div className="mt-8">

                  <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                    <h3 className="text-xl font-bold text-gray-800">
                      📖 My Previous Reflections
                    </h3>

                    <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">
                      {reflectionHistory.length} Saved
                    </span>

                  </div>

                  {reflectionHistory.length === 0 ? (

                    <div className="bg-gray-50 border border-dashed border-gray-300 rounded-2xl p-8 text-center">

                      <div className="text-4xl mb-3">🌱</div>

                      <p className="font-semibold text-gray-700">
                        No reflections saved yet
                      </p>

                      <p className="text-gray-500 text-sm mt-2">
                        Your saved reflections will appear here.
                      </p>

                    </div>

                  ) : (

                    <div className="space-y-4">

                      {reflectionHistory.map((item) => (

                        <div
                          key={item.id}
                          className="bg-purple-50 rounded-2xl p-5 border border-purple-100"
                        >

                          <div className="flex justify-between items-start gap-3">

                            <div className="min-w-0">

                              <p className="text-xs text-purple-600 font-semibold">
                                📅{" "}
                                {new Date(item.timestamp).toLocaleString()}
                              </p>

                              <p className="text-gray-700 mt-3 whitespace-pre-wrap break-words">
                                {item.text}
                              </p>

                            </div>

                            <button
                              onClick={() => deleteReflection(item.id)}
                              className="text-red-500 hover:text-red-700 text-sm font-semibold shrink-0"
                              aria-label="Delete reflection"
                            >
                              Delete
                            </button>

                          </div>

                        </div>

                      ))}

                    </div>

                  )}

                </div>

              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}

export default Relaxation;
