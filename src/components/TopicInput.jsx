import { useState, useCallback } from "react";
import { useDebate } from "../context/DebateContext";

export function TopicInput() {
  const { state, dispatch } = useDebate();
  const [input, setInput] = useState("");

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed) return;
    dispatch({ type: "SET_TOPIC", payload: trimmed });
    setInput("");
  }, [input, dispatch]);

  console.log(state)

  const handleKey = useCallback(
    (e) => {
      if (e.key === "Enter") handleSubmit();
    },
    [handleSubmit],
  );

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold text-center mb-2 tracking-tight">
        <span className="text-blue-400">AI</span> Debate{" "}
        <span className="text-orange-400">Arena</span>
      </h1>
      <p className="text-center text-gray-500 text-sm mb-8">
        Gemini argues <span className="text-blue-400 font-semibold">FOR</span> ·
        Llama argues{" "}
        <span className="text-orange-400 font-semibold">AGAINST</span>
      </p>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Enter a debate topic..."
          className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 
                     text-sm text-gray-100 placeholder-gray-600
                     focus:outline-none focus:border-blue-500 transition-colors"
        />
        <button
          onClick={handleSubmit}
          disabled={!input.trim()}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 
                     disabled:cursor-not-allowed rounded-lg text-sm font-semibold 
                     transition-all active:scale-95"
        >
          Start
        </button>
      </div>

      {state.topic && (
        <div className="mt-4 text-center">
          <span className="text-xs text-gray-500">Debating: </span>
          <span className="text-xs text-gray-300 font-medium">
            "{state.topic}"
          </span>
          <button
            onClick={() => dispatch({ type: "RESET" })}
            className="ml-3 text-xs text-gray-600 hover:text-gray-400 underline transition-colors"
          >
            change topic
          </button>
        </div>
      )}
    </div>
  );
}
