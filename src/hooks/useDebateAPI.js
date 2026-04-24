import { useCallback, useRef } from "react";
import { useDebate } from "../context/DebateContext";

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY;

export function useDebateAPI() {
  const { state, dispatch } = useDebate();

  const callGemini = useCallback(async (topic, history) => {
    const prompt =
      history.length > 0
        ? `You are an expert debater arguing FOR: "${topic}".
Review the history: ${history}
Provide a concise, hard-hitting argument (3-4 sentences).
Ensure your points are complete and logically sound.`
        : `You are debating FOR: "${topic}". Open the debate with your strongest argument in short sentences.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {},
        }),
      },
    );
    if (!res.ok) throw new Error(`Gemini error: ${res.status}`);
    const data = await res.json();
    return data.candidates[0].content.parts[0].text;
  }, []);

  const callGroq = useCallback(async (topic, history) => {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `You are debating AGAINST the position: "${topic}". Be sharp, direct, and persuasive. 2-3 sentences max.`,
          },
          {
            role: "user",
            content:
              history.length > 0
                ? `Debate so far:\n${history}\n\nGive your counter-argument.`
                : `Open with your strongest counter-argument.`,
          },
        ],
        max_tokens: 200,
        temperature: 0.9,
      }),
    });
    if (!res.ok) throw new Error(`Groq error: ${res.status}`);
    const data = await res.json();
    return data.choices[0].message.content;
  }, []);

  const runDebateRound = useCallback(async () => {
    if (!state.topic || state.isLoading) return;

    dispatch({ type: "START_LOADING" });

    const history = state.messages
      .map(
        (m) =>
          `${m.role === "gemini" ? "[FOR - Gemini]" : "[AGAINST - Llama]"}: ${m.content}`,
      )
      .join("\n\n");

    try {
      const geminiArg = await callGemini(state.topic, history);
      dispatch({
        type: "ADD_MESSAGE",
        payload: { role: "gemini", content: geminiArg, timestamp: Date.now() },
      });

      await new Promise((r) => setTimeout(r, 600));
      dispatch({ type: "START_LOADING" });

      const updatedHistory = history + `\n\n[FOR - Gemini]: ${geminiArg}`;
      const llamaArg = await callGroq(state.topic, updatedHistory);
      dispatch({
        type: "ADD_MESSAGE",
        payload: { role: "llama", content: llamaArg, timestamp: Date.now() },
      });
    } catch (err) {
      if (err.name !== "AbortError") {
        dispatch({ type: "SET_ERROR", payload: err.message });
      }
    }
  }, [
    state.topic,
    state.messages,
    state.isLoading,
    callGemini,
    callGroq,
    dispatch,
  ]);

  return { runDebateRound };
}
