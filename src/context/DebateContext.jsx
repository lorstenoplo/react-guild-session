import { createContext, useContext, useReducer } from "react";

const initialState = {
  messages: [],
  isLoading: false,
  error: null,
  topic: "",
  round: 0,
};

function debateReducer(state, action) {
  switch (action.type) {
    case "SET_TOPIC":
      return { ...initialState, topic: action.payload };
    case "START_LOADING":
      return { ...state, isLoading: true, error: null };
    case "ADD_MESSAGE":
      return {
        ...state,
        isLoading: false,
        messages: [...state.messages, action.payload],
        round: state.round + 1,
      };
    case "SET_ERROR":
      return { ...state, isLoading: false, error: action.payload };
    case "RESET":
      return { ...initialState, topic: state.topic };
    default:
      return state;
  }
}

const DebateContext = createContext(null);

export function DebateProvider({ children }) {
  const [state, dispatch] = useReducer(debateReducer, initialState);
  return (
    <DebateContext.Provider value={{ state, dispatch }}>
      {children}
    </DebateContext.Provider>
  );
}

export function useDebate() {
  const ctx = useContext(DebateContext);
  if (!ctx) throw new Error("useDebate must be inside DebateProvider");
  return ctx;
}
