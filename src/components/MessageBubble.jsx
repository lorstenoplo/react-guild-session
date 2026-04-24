import React from "react";

export function MessageBubble({ message }) {
  const isGemini = message.role === "gemini";

  return (
    <div className={`flex gap-3 ${isGemini ? "flex-row" : "flex-row-reverse"}`}>
      {/* Avatar */}
      <div
        className={`
        w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
        ${
          isGemini
            ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
            : "bg-orange-500/20 text-orange-400 border border-orange-500/30"
        }
      `}
      >
        {isGemini ? "G" : "L"}
      </div>

      {/* Bubble */}
      <div
        className={`
        max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed
        ${
          isGemini
            ? "bg-blue-500/10 border border-blue-500/20 text-gray-200 rounded-tl-sm"
            : "bg-orange-500/10 border border-orange-500/20 text-gray-200 rounded-tr-sm"
        }
      `}
      >
        <div
          className={`text-[10px] font-semibold mb-1 ${isGemini ? "text-blue-400" : "text-orange-400"}`}
        >
          {isGemini ? "GEMINI · FOR" : "LLAMA · AGAINST"}
        </div>
        {message.content}
      </div>
    </div>
  );
}
