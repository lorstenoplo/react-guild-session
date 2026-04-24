import { useEffect, useRef, useMemo } from "react";
import { useDebate } from "../context/DebateContext";
import { useDebateAPI } from "../hooks/useDebateAPI";
import { MessageBubble } from "./MessageBubble";

function LoadingDots({ color }) {
  return (
    <div className={`flex items-center gap-1 px-4 py-3 ${color}`}>
      {[0, 150, 300].map((delay) => (
        <div
          key={delay}
          style={{ animationDelay: `${delay}ms` }}
          className="w-2 h-2 bg-current rounded-full animate-bounce"
        />
      ))}
    </div>
  );
}

export function DebateArena() {
  const { state } = useDebate();
  const { runDebateRound } = useDebateAPI();
  const bottomRef = useRef(null);

  // useMemo: only recompute when messages change
  const roundCount = useMemo(() => state.messages.length / 2, [state.messages]);

  // useEffect + useRef: scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.messages, state.isLoading]);

  if (!state.topic) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-gray-500 font-mono">
            ROUND{" "}
            {Math.ceil(state.messages.length / 2) + (state.isLoading ? 1 : 0)}
          </span>
        </div>
        <span className="text-xs text-gray-600 font-mono">
          {state.messages.length} arguments
        </span>
      </div>

      {/* Messages */}
      <div className="space-y-4 min-h-[200px]">
        {state.messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}

        {/* Loading indicator */}
        {state.isLoading && (
          <div
            className={`flex gap-3 ${state.messages.length % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}
          >
            <div
              className={`
              w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
              ${
                state.messages.length % 2 === 0
                  ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                  : "bg-orange-500/20 text-orange-400 border border-orange-500/30"
              }
            `}
            >
              {state.messages.length % 2 === 0 ? "G" : "L"}
            </div>
            <div
              className={`
              rounded-2xl border
              ${
                state.messages.length % 2 === 0
                  ? "bg-blue-500/10 border-blue-500/20"
                  : "bg-orange-500/10 border-orange-500/20"
              }
            `}
            >
              <LoadingDots
                color={
                  state.messages.length % 2 === 0
                    ? "text-blue-400"
                    : "text-orange-400"
                }
              />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Error */}
      {state.error && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-xs">
          ⚠ {state.error}
        </div>
      )}

      {/* Continue Button */}
      <div className="mt-6 flex justify-center">
        <button
          onClick={runDebateRound}
          disabled={state.isLoading}
          className="px-8 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-600 
                     hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed 
                     rounded-lg text-sm font-semibold transition-all active:scale-95"
        >
          {state.isLoading
            ? "Debating..."
            : state.messages.length === 0
              ? "Begin Debate →"
              : "Next Round →"}
        </button>
      </div>
    </div>
  );
}
