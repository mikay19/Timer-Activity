import { useState, useEffect } from "react";
import { Pause, PlayIcon, Square, Trash2 } from "lucide-react";

const Timer = () => {
  const [timers, setTimers] = useState([]);
  const [secondsInput, setSecondsInput] = useState("");
  const [descriptionInput, setDescriptionInput] = useState("");

  const secondsValue = parseInt(secondsInput) || 0;
  const isFormValid = secondsValue > 0 && descriptionInput.trim() !== "";

  const handleClearForm = () => {
    setSecondsInput("");
    setDescriptionInput("");
  };

  const handleSaveTimer = (event) => {
    event.preventDefault();
    if (!isFormValid) return;

    const newTimer = {
      id: crypto.randomUUID(),
      seconds: secondsValue,
      remainingSeconds: secondsValue,
      description: descriptionInput,
      status: "ready",
      endTime: null,
    };

    setTimers((prev) => [...prev, newTimer]);
    handleClearForm();
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        let hasChanges = false;

        const nextTimers = prev.map((timer) => {
          if (timer.status !== "playing") return timer;

          const currentRemaining = Math.ceil(
            (timer.endTime - Date.now()) / 1000,
          );

          if (currentRemaining <= 0) {
            hasChanges = true;
            return { ...timer, remainingSeconds: 0, status: "finished" };
          } else if (currentRemaining !== timer.remainingSeconds) {
            hasChanges = true;
            return { ...timer, remainingSeconds: currentRemaining };
          }

          return timer;
        });

        return hasChanges ? nextTimers : prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const updateTimer = (id, updates) => {
    setTimers((prev) =>
      prev.map((timer) => (timer.id === id ? { ...timer, ...updates } : timer)),
    );
  };

  const handlePlay = (id) => {
    setTimers((prev) =>
      prev.map((timer) =>
        timer.id === id
          ? {
              ...timer,
              status: "playing",
              endTime: Date.now() + timer.remainingSeconds * 1000,
            }
          : timer,
      ),
    );
  };

  const handlePause = (id) => updateTimer(id, { status: "paused" });

  const handleStop = (id, originalSeconds) => {
    updateTimer(id, { status: "ready", remainingSeconds: originalSeconds });
  };

  const handleDelete = (id) => {
    setTimers((prev) => prev.filter((timer) => timer.id !== id));
  };

  const formatTime = (totalSeconds) => {
    const m = Math.floor(Math.max(0, totalSeconds) / 60);
    const s = Math.max(0, totalSeconds) % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div>
      <div className="mb-6 flex justify-center">
        <div className="w-full max-w-md rounded-xl border-2 border-gray-300 bg-white p-6 shadow-lg">
          <h2 className="mb-4 text-xl font-semibold">Create Timer</h2>
          <form className="space-y-3" onSubmit={handleSaveTimer}>
            <label className="block">
              <span className="text-sm font-medium">Seconds</span>
              <input
                type="number"
                min={1}
                value={secondsInput}
                onChange={(e) => setSecondsInput(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                placeholder="90"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Description</span>
              <textarea
                rows={3}
                value={descriptionInput}
                onChange={(e) => setDescriptionInput(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                placeholder="Focus session"
              />
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!isFormValid}
                className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                Save
              </button>
              <button
                type="button"
                onClick={handleClearForm}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium"
              >
                Clear
              </button>
            </div>
          </form>
        </div>
      </div>

      <hr className="my-9" />

      <div className="flex flex-wrap gap-4">
        {timers.map((timer) => (
          <div
            key={timer.id}
            className="w-64 rounded-xl border-4 border-gray-300 bg-white p-6 shadow-lg"
          >
            <h1 className="mb-3 text-center text-4xl font-bold">
              {formatTime(timer.remainingSeconds)}
            </h1>

            <div className="mb-4 flex items-center justify-center gap-2">
              {(timer.status === "ready" ||
                timer.status === "paused" ||
                timer.status === "finished") && (
                <button
                  className="inline-flex items-center justify-center rounded-md bg-green-950 p-2"
                  onClick={() => handlePlay(timer.id)}
                  aria-label="Play"
                  title="Play"
                  disabled={
                    timer.remainingSeconds <= 0 && timer.status !== "finished"
                  }
                >
                  <PlayIcon className="text-white" aria-hidden="true" />
                </button>
              )}

              {(timer.status === "playing" || timer.status === "finished") && (
                <>
                  {timer.status === "playing" && (
                    <button
                      className="inline-flex items-center justify-center rounded-md bg-yellow-600 p-2"
                      onClick={() => handlePause(timer.id)}
                      aria-label="Pause"
                      title="Pause"
                    >
                      <Pause className="text-white" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    className="inline-flex items-center justify-center rounded-md bg-red-600 p-2"
                    onClick={() => handleStop(timer.id, timer.seconds)}
                    aria-label="Stop"
                    title="Stop"
                  >
                    <Square className="text-white" aria-hidden="true" />
                  </button>
                </>
              )}

              <button
                className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white p-2"
                onClick={() => handleDelete(timer.id)}
                aria-label="Delete"
                title="Delete"
              >
                <Trash2 className="text-gray-700" aria-hidden="true" />
              </button>
            </div>

            <p className="min-h-12 border border-dashed p-2 text-sm text-gray-500">
              {timer.description || "No description"}
            </p>
            <p className="mt-2 text-center text-xs text-gray-500">
              Status: {timer.status}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Timer;
