# React Session: AI Debate Arena
### Teaching Guide — Full Script + Code

**Stack:** React + Tailwind CSS  
**APIs:** Gemini 2.5 Flash (Google AI Studio, free) + Groq `llama-3.3-70b-versatile` (free)  
**Project:** Two AIs debate any topic you enter. Gemini argues FOR, Llama argues AGAINST.

---

## PART 1 — How React Actually Works (20 min)

### 🗣️ What to Say

> "Before we write a single line, I want you to understand *why* React exists. Because if you don't get this, hooks won't make sense."

**The DOM problem:**
> "Imagine you have a counter app. Every time the count changes, you need to:
> find the element, update its text, maybe update a button's disabled state, maybe update a label...
> In vanilla JS, you're doing all that manually. You forget one update, your UI is broken.
> React's core idea: **describe what the UI should look like for any given state, and React figures out the minimum DOM changes needed.**"

**The component mental model:**
> "A React component is just a function that takes some data (props) and returns JSX (UI).
> Think of it like a stamp. You define the shape once, use it everywhere with different ink."

**Why is React better than vanilla JS?**
- Declarative, not imperative — you say *what* you want, not *how* to do it
- Component reuse — build once, use everywhere
- Virtual DOM — React batches and minimizes actual DOM updates (fast)
- Ecosystem — React Query, React Router, Zustand, etc.
- Interview answer: "React uses a reconciliation algorithm to diff the virtual DOM against the real DOM and only apply necessary changes."

**Common interview questions to cover here:**
- "What is the virtual DOM?" → A lightweight JS copy of the real DOM. React diffs it to find minimal changes.
- "What's the difference between props and state?" → Props: data passed IN (read-only). State: data owned by the component (mutable, triggers re-render).
- "Why can't you modify props?" → One-way data flow. Parent controls what child receives. Predictable, debuggable.
- "What causes a re-render?" → State change, prop change, or parent re-render.

### Code: Show This First (just JSX basics, no hooks yet)

```jsx
// This is ALL React is at its core
// A function that takes data and returns UI

function DebaterCard({ name, stance, color }) {
  return (
    <div className={`p-4 rounded-lg border-2 ${color}`}>
      <h2 className="text-xl font-bold">{name}</h2>
      <p className="text-sm opacity-70">{stance}</p>
    </div>
  );
}

// Usage
<DebaterCard name="Gemini" stance="FOR" color="border-blue-500" />
<DebaterCard name="Llama" stance="AGAINST" color="border-orange-500" />
```

> "See how the same component renders differently based on props? That's it. That's React."

---

## PART 2 — useState and useEffect (15 min)

### 🗣️ What to Say

> "useState is how a component remembers things across renders.
> Every time state changes, React re-runs your component function. It's literally called again.
> The key insight: React remembers the state between calls. Your variables don't reset."

**Gotcha to teach:**
> "This is where everyone gets confused: `setState` does NOT immediately update the variable.
> It schedules a re-render. So if you read the variable right after setting it, you'll get the old value."

```jsx
// WRONG — common beginner mistake
const [count, setCount] = useState(0);
setCount(count + 1);
console.log(count); // Still 0! Re-render hasn't happened yet

// RIGHT — use functional update when depending on previous state
setCount(prev => prev + 1);
```

**useEffect:**
> "useEffect says: 'after this render, run this side effect.'
> Side effects are anything outside your component: API calls, timers, subscriptions, DOM manipulation.
> The dependency array controls WHEN it runs."

```jsx
// Runs once on mount (empty deps)
useEffect(() => {
  console.log("Component mounted");
}, []);

// Runs every time 'topic' changes
useEffect(() => {
  console.log("Topic changed to:", topic);
}, [topic]);

// Cleanup — important for timers/subscriptions
useEffect(() => {
  const timer = setInterval(() => tick(), 1000);
  return () => clearInterval(timer); // cleanup on unmount
}, []);
```

**Interview questions:**
- "What's the difference between useEffect with [], with deps, and with nothing?" → Mount only / on dep change / every render
- "What is a cleanup function?" → Returned from useEffect, runs before the next effect or on unmount. Prevents memory leaks.

---

## PART 3 — useReducer (20 min)

### 🗣️ What to Say

> "useState is great for simple values. But what happens when your state is complex and multiple actions can change it?
> Imagine our debate: we have messages, loading states, error states, which round we're on...
> If we use useState for all of that, our update logic is scattered everywhere. That's where useReducer comes in."

> "useReducer is basically Redux but built into React.
> You have: **state** (current data), **action** (what happened), **reducer** (how state changes).
> The reducer is a pure function — same input, same output, no side effects."

```jsx
// The state shape for our debate
const initialState = {
  messages: [],        // Array of { role: 'gemini'|'llama', content: string }
  isLoading: false,    // Are we waiting for an API response?
  error: null,         // Any error message
  topic: '',           // The debate topic
  round: 0,            // Which round we're on
};

// The reducer — pure function, no API calls, no side effects
function debateReducer(state, action) {
  switch (action.type) {
    case 'SET_TOPIC':
      return { ...state, topic: action.payload, messages: [], round: 0 };
    
    case 'START_LOADING':
      return { ...state, isLoading: true, error: null };
    
    case 'ADD_MESSAGE':
      return {
        ...state,
        isLoading: false,
        messages: [...state.messages, action.payload],
        round: state.round + 1,
      };
    
    case 'SET_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    
    default:
      return state;
  }
}

// Usage in component
const [state, dispatch] = useReducer(debateReducer, initialState);

// Dispatching actions
dispatch({ type: 'SET_TOPIC', payload: 'AI will replace programmers' });
dispatch({ type: 'ADD_MESSAGE', payload: { role: 'gemini', content: '...' } });
```

> "Notice: the reducer doesn't care HOW we got the data. It just updates state.
> The API call logic lives separately. Clean separation of concerns."

**Interview questions:**
- "When do you use useReducer over useState?" → When state logic is complex, multiple sub-values, or next state depends on previous in non-trivial ways.
- "What must a reducer always be?" → A pure function. No side effects, no mutations.

---

## PART 4 — useContext (15 min)

### 🗣️ What to Say

> "Imagine you have the debate state in App, but you need it in a deeply nested component.
> You could pass it down through every component — that's called prop drilling.
> It works, but it's painful. useContext is the solution."

> "Context is like a global variable that only React components can see.
> You create it once, wrap your tree with a Provider, and any component can read it with useContext — no prop drilling."

```jsx
// 1. Create the context
const DebateContext = createContext(null);

// 2. Create a provider component
function DebateProvider({ children }) {
  const [state, dispatch] = useReducer(debateReducer, initialState);
  
  return (
    <DebateContext.Provider value={{ state, dispatch }}>
      {children}
    </DebateContext.Provider>
  );
}

// 3. Create a custom hook to use it (best practice)
function useDebate() {
  const context = useContext(DebateContext);
  if (!context) throw new Error('useDebate must be used inside DebateProvider');
  return context;
}

// 4. Use in any component, no matter how deep
function MessageList() {
  const { state } = useDebate(); // No props needed!
  return (
    <div>
      {state.messages.map((msg, i) => (
        <MessageBubble key={i} message={msg} />
      ))}
    </div>
  );
}
```

> "This is the pattern used in almost every production React app.
> Context + useReducer is basically Redux — but without the extra library."

---

## PART 5 — useRef, useCallback, useMemo (15 min)

### 🗣️ What to Say

**useRef:**
> "useRef gives you a mutable box that persists across renders — but changing it does NOT trigger a re-render.
> Two main uses: accessing DOM elements directly, and storing values you don't want to trigger re-renders."

```jsx
// Use 1: DOM access (scroll to bottom after new message)
const bottomRef = useRef(null);

useEffect(() => {
  bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
}, [state.messages]);

// In JSX
<div ref={bottomRef} />

// Use 2: Store AbortController without triggering re-render
const abortRef = useRef(null);

async function callAPI() {
  abortRef.current?.abort(); // cancel previous request
  abortRef.current = new AbortController();
  
  const res = await fetch(url, { signal: abortRef.current.signal });
  // ...
}
```

**useCallback:**
> "Every time your component re-renders, all functions inside it are recreated.
> useCallback memoizes a function — React returns the SAME function reference if deps haven't changed.
> Why care? Because if you pass a function as a prop, a new reference means the child re-renders unnecessarily."

```jsx
// Without useCallback — new function every render
const handleSubmit = () => dispatch({ type: 'SET_TOPIC', payload: input });

// With useCallback — same function reference if 'input' hasn't changed
const handleSubmit = useCallback(() => {
  dispatch({ type: 'SET_TOPIC', payload: input });
}, [input]);
```

**useMemo:**
> "useMemo memoizes a computed VALUE. Use it when you have expensive calculations that depend on specific values."

```jsx
// Recalculates only when messages changes
const geminiMessages = useMemo(
  () => state.messages.filter(m => m.role === 'gemini'),
  [state.messages]
);

const llamaMessages = useMemo(
  () => state.messages.filter(m => m.role === 'llama'),
  [state.messages]
);
```

**Interview questions:**
- "Difference between useRef and useState?" → useRef changes don't trigger re-renders
- "When should you use useMemo?" → Expensive computations, but don't overuse — the memoization itself has a cost
- "What's the rule of thumb for useCallback?" → Only when the function is a dependency of another hook or passed to a memoized child

---

## PART 6 — Custom Hooks (10 min)

### 🗣️ What to Say

> "This is the most powerful pattern in React and what separates senior devs from juniors.
> Custom hooks let you extract and reuse stateful logic.
> Any function that starts with `use` and calls other hooks is a custom hook."

> "In our debate app, the API call logic is complex. Let's extract it."

```jsx
// hooks/useDebateAPI.js
// This custom hook encapsulates ALL the API logic

function useDebateAPI() {
  const { state, dispatch } = useDebate();
  const abortRef = useRef(null);

  const callGemini = useCallback(async (topic, history) => {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{
                text: `You are debating FOR the position: "${topic}". 
                       Previous exchanges: ${history}
                       Give ONE strong argument in 2-3 sentences. Be direct and persuasive.`
              }]
            }
          ]
        })
      }
    );
    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  }, []);

  const callGroq = useCallback(async (topic, history) => {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `You are debating AGAINST the position: "${topic}". Give ONE strong counter-argument in 2-3 sentences. Be direct and persuasive.`
          },
          {
            role: 'user',
            content: `Previous exchanges: ${history}\nGive your counter-argument now.`
          }
        ],
        max_tokens: 200
      })
    });
    const data = await response.json();
    return data.choices[0].message.content;
  }, []);

  const runDebateRound = useCallback(async () => {
    if (!state.topic || state.isLoading) return;
    
    dispatch({ type: 'START_LOADING' });
    
    const history = state.messages
      .map(m => `${m.role === 'gemini' ? 'FOR' : 'AGAINST'}: ${m.content}`)
      .join('\n');

    try {
      // Gemini argues FOR
      const geminiArg = await callGemini(state.topic, history);
      dispatch({ type: 'ADD_MESSAGE', payload: { role: 'gemini', content: geminiArg } });

      // Small delay so it feels like a real debate
      await new Promise(r => setTimeout(r, 800));

      dispatch({ type: 'START_LOADING' });

      // Llama argues AGAINST  
      const llamaArg = await callGroq(state.topic, history + `\nFOR: ${geminiArg}`);
      dispatch({ type: 'ADD_MESSAGE', payload: { role: 'llama', content: llamaArg } });

    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
    }
  }, [state.topic, state.messages, state.isLoading, callGemini, callGroq, dispatch]);

  return { runDebateRound };
}
```

> "Now our components are clean. No API logic. No complex state management.
> Just call `runDebateRound()` and the hook handles everything.
> This is what makes code maintainable."

---

## PART 7 — Tailwind CSS Crash Course (10 min)

### 🗣️ What to Say

> "Tailwind is utility-first CSS. Instead of writing CSS classes and then CSS, you compose utilities directly in HTML/JSX.
> It sounds weird at first but you'll never want to write a CSS file again."

```jsx
// Old way — write class, then go to CSS file
<div className="card">
// .card { padding: 16px; background: white; border-radius: 8px; }

// Tailwind way — everything inline, nothing to name
<div className="p-4 bg-white rounded-lg">

// Responsive (sm: md: lg: prefixes)
<div className="text-sm md:text-base lg:text-lg">

// Dark mode
<div className="bg-white dark:bg-gray-900 text-black dark:text-white">

// Hover/Focus states
<button className="bg-blue-500 hover:bg-blue-600 active:scale-95 transition-all">

// Flex and Grid
<div className="flex items-center justify-between gap-4">
<div className="grid grid-cols-2 gap-6">

// Animate (built-in)
<div className="animate-pulse">  // loading skeleton
<div className="animate-spin">   // loading spinner
<div className="animate-bounce"> // attention
```

**Key Tailwind patterns to show:**
```jsx
// Card component
<div className="bg-gray-900 border border-gray-700 rounded-xl p-6 shadow-lg hover:border-gray-500 transition-colors">

// Badge
<span className="px-2 py-1 text-xs font-semibold bg-blue-500/20 text-blue-400 rounded-full border border-blue-500/30">
  FOR
</span>

// Loading state
<div className="flex items-center gap-2 text-gray-400">
  <div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0ms]" />
  <div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:150ms]" />
  <div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:300ms]" />
</div>
```

---

## PART 8 — Full Project Code

### Setup

```bash
npm create vite@latest debate-arena -- --template react
cd debate-arena
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**tailwind.config.js:**
```js
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: {} },
  plugins: [],
}
```

**index.css** (replace everything):
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #0a0a0a;
  color: #e5e7eb;
  font-family: 'Courier New', monospace;
}
```

---

### File: `src/config.js`
> "In a real app you'd use .env files. For today, we'll put keys here and delete after."

```js
export const GEMINI_KEY = 'YOUR_GEMINI_KEY_HERE';   // aistudio.google.com
export const GROQ_KEY = 'YOUR_GROQ_KEY_HERE';       // console.groq.com
```

---

### File: `src/context/DebateContext.jsx`
> "This is our global state. Notice it's just useReducer + Context — no Redux needed."

```jsx
import { createContext, useContext, useReducer } from 'react';

const initialState = {
  messages: [],
  isLoading: false,
  error: null,
  topic: '',
  round: 0,
};

function debateReducer(state, action) {
  switch (action.type) {
    case 'SET_TOPIC':
      return { ...initialState, topic: action.payload };
    case 'START_LOADING':
      return { ...state, isLoading: true, error: null };
    case 'ADD_MESSAGE':
      return {
        ...state,
        isLoading: false,
        messages: [...state.messages, action.payload],
        round: state.round + 1,
      };
    case 'SET_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'RESET':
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
  if (!ctx) throw new Error('useDebate must be inside DebateProvider');
  return ctx;
}
```

---

### File: `src/hooks/useDebateAPI.js`
> "Custom hook — extracts all API logic out of components. Components just call runDebateRound()."

```js
import { useCallback, useRef } from 'react';
import { useDebate } from '../context/DebateContext';
import { GEMINI_KEY, GROQ_KEY } from '../config';

export function useDebateAPI() {
  const { state, dispatch } = useDebate();
  const abortRef = useRef(null);

  const callGemini = useCallback(async (topic, history) => {
    const prompt = history.length > 0
      ? `You are debating FOR: "${topic}". The debate so far:\n${history}\n\nGive your next argument in 2-3 sharp, persuasive sentences.`
      : `You are debating FOR: "${topic}". Open the debate with your strongest argument in 2-3 sentences.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 200, temperature: 0.9 }
        })
      }
    );
    if (!res.ok) throw new Error(`Gemini error: ${res.status}`);
    const data = await res.json();
    return data.candidates[0].content.parts[0].text;
  }, []);

  const callGroq = useCallback(async (topic, history) => {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `You are debating AGAINST the position: "${topic}". Be sharp, direct, and persuasive. 2-3 sentences max.`
          },
          {
            role: 'user',
            content: history.length > 0
              ? `Debate so far:\n${history}\n\nGive your counter-argument.`
              : `Open with your strongest counter-argument.`
          }
        ],
        max_tokens: 200,
        temperature: 0.9
      })
    });
    if (!res.ok) throw new Error(`Groq error: ${res.status}`);
    const data = await res.json();
    return data.choices[0].message.content;
  }, []);

  const runDebateRound = useCallback(async () => {
    if (!state.topic || state.isLoading) return;

    // Cancel any previous in-flight request
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    dispatch({ type: 'START_LOADING' });

    const history = state.messages
      .map(m => `${m.role === 'gemini' ? '[FOR - Gemini]' : '[AGAINST - Llama]'}: ${m.content}`)
      .join('\n\n');

    try {
      const geminiArg = await callGemini(state.topic, history);
      dispatch({
        type: 'ADD_MESSAGE',
        payload: { role: 'gemini', content: geminiArg, timestamp: Date.now() }
      });

      await new Promise(r => setTimeout(r, 600));
      dispatch({ type: 'START_LOADING' });

      const updatedHistory = history + `\n\n[FOR - Gemini]: ${geminiArg}`;
      const llamaArg = await callGroq(state.topic, updatedHistory);
      dispatch({
        type: 'ADD_MESSAGE',
        payload: { role: 'llama', content: llamaArg, timestamp: Date.now() }
      });
    } catch (err) {
      if (err.name !== 'AbortError') {
        dispatch({ type: 'SET_ERROR', payload: err.message });
      }
    }
  }, [state.topic, state.messages, state.isLoading, callGemini, callGroq, dispatch]);

  return { runDebateRound };
}
```

---

### File: `src/components/TopicInput.jsx`
> "Notice: controlled input, useCallback for the handler, dispatches to context."

```jsx
import { useState, useCallback } from 'react';
import { useDebate } from '../context/DebateContext';

export function TopicInput() {
  const { state, dispatch } = useDebate();
  const [input, setInput] = useState('');

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed) return;
    dispatch({ type: 'SET_TOPIC', payload: trimmed });
    setInput('');
  }, [input, dispatch]);

  const handleKey = useCallback((e) => {
    if (e.key === 'Enter') handleSubmit();
  }, [handleSubmit]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold text-center mb-2 tracking-tight">
        <span className="text-blue-400">AI</span> Debate{' '}
        <span className="text-orange-400">Arena</span>
      </h1>
      <p className="text-center text-gray-500 text-sm mb-8">
        Gemini argues <span className="text-blue-400 font-semibold">FOR</span> ·
        Llama argues <span className="text-orange-400 font-semibold">AGAINST</span>
      </p>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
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
          <span className="text-xs text-gray-300 font-medium">"{state.topic}"</span>
          <button
            onClick={() => dispatch({ type: 'RESET' })}
            className="ml-3 text-xs text-gray-600 hover:text-gray-400 underline transition-colors"
          >
            change topic
          </button>
        </div>
      )}
    </div>
  );
}
```

---

### File: `src/components/MessageBubble.jsx`
> "Pure presentational component — no hooks, no state. Just props in, UI out."

```jsx
export function MessageBubble({ message }) {
  const isGemini = message.role === 'gemini';

  return (
    <div className={`flex gap-3 ${isGemini ? 'flex-row' : 'flex-row-reverse'}`}>
      {/* Avatar */}
      <div className={`
        w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
        ${isGemini 
          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
          : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
        }
      `}>
        {isGemini ? 'G' : 'L'}
      </div>

      {/* Bubble */}
      <div className={`
        max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed
        ${isGemini
          ? 'bg-blue-500/10 border border-blue-500/20 text-gray-200 rounded-tl-sm'
          : 'bg-orange-500/10 border border-orange-500/20 text-gray-200 rounded-tr-sm'
        }
      `}>
        <div className={`text-[10px] font-semibold mb-1 ${isGemini ? 'text-blue-400' : 'text-orange-400'}`}>
          {isGemini ? 'GEMINI · FOR' : 'LLAMA · AGAINST'}
        </div>
        {message.content}
      </div>
    </div>
  );
}
```

---

### File: `src/components/DebateArena.jsx`
> "This is where everything comes together. useRef for scroll, useMemo for filtered messages."

```jsx
import { useEffect, useRef, useMemo } from 'react';
import { useDebate } from '../context/DebateContext';
import { useDebateAPI } from '../hooks/useDebateAPI';
import { MessageBubble } from './MessageBubble';

function LoadingDots({ color }) {
  return (
    <div className={`flex items-center gap-1 px-4 py-3 ${color}`}>
      {[0, 150, 300].map(delay => (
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
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages, state.isLoading]);

  if (!state.topic) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-gray-500 font-mono">
            ROUND {Math.ceil(state.messages.length / 2) + (state.isLoading ? 1 : 0)}
          </span>
        </div>
        <span className="text-xs text-gray-600 font-mono">{state.messages.length} arguments</span>
      </div>

      {/* Messages */}
      <div className="space-y-4 min-h-[200px]">
        {state.messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}

        {/* Loading indicator */}
        {state.isLoading && (
          <div className={`flex gap-3 ${state.messages.length % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}>
            <div className={`
              w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
              ${state.messages.length % 2 === 0
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
              }
            `}>
              {state.messages.length % 2 === 0 ? 'G' : 'L'}
            </div>
            <div className={`
              rounded-2xl border
              ${state.messages.length % 2 === 0
                ? 'bg-blue-500/10 border-blue-500/20'
                : 'bg-orange-500/10 border-orange-500/20'
              }
            `}>
              <LoadingDots color={state.messages.length % 2 === 0 ? 'text-blue-400' : 'text-orange-400'} />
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
            ? 'Debating...'
            : state.messages.length === 0
            ? 'Begin Debate →'
            : 'Next Round →'
          }
        </button>
      </div>
    </div>
  );
}
```

---

### File: `src/App.jsx`
> "App is clean — just wraps everything in the provider and renders two components."

```jsx
import { DebateProvider } from './context/DebateContext';
import { TopicInput } from './components/TopicInput';
import { DebateArena } from './components/DebateArena';

export default function App() {
  return (
    <DebateProvider>
      <div className="min-h-screen px-4 py-16">
        <TopicInput />
        <DebateArena />
      </div>
    </DebateProvider>
  );
}
```

---

## PART 9 — Bonus: Tailwind Enhancements to Show Live

### Scoreboard (teach useMemo + derived state)

```jsx
// Add to DebateArena.jsx — calculate "winner" by message count
const stats = useMemo(() => ({
  geminiCount: state.messages.filter(m => m.role === 'gemini').length,
  llamaCount: state.messages.filter(m => m.role === 'llama').length,
}), [state.messages]);

// Then show
<div className="flex gap-4 text-xs text-center">
  <div className="flex-1 p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
    <div className="text-blue-400 font-bold text-lg">{stats.geminiCount}</div>
    <div className="text-gray-500">Gemini</div>
  </div>
  <div className="flex-1 p-2 bg-orange-500/10 border border-orange-500/20 rounded-lg">
    <div className="text-orange-400 font-bold text-lg">{stats.llamaCount}</div>
    <div className="text-gray-500">Llama</div>
  </div>
</div>
```

### Export Transcript (teach useRef for non-render state)

```jsx
const exportDebate = useCallback(() => {
  const text = state.messages
    .map(m => `[${m.role.toUpperCase()}]: ${m.content}`)
    .join('\n\n');
  const blob = new Blob([`TOPIC: ${state.topic}\n\n${text}`], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'debate.txt';
  a.click();
}, [state]);
```

---

## QUICK REFERENCE: Hook Cheat Sheet

| Hook | Use For | Triggers Re-render? |
|------|---------|---------------------|
| `useState` | Simple values | Yes |
| `useReducer` | Complex state with actions | Yes |
| `useEffect` | Side effects, API calls, subscriptions | No |
| `useContext` | Read shared context | Yes (when context changes) |
| `useRef` | DOM access, persisted values | No |
| `useCallback` | Memoize functions | No |
| `useMemo` | Memoize computed values | No |
| Custom hook | Extract reusable logic | Depends on what's inside |

---

## Getting API Keys

**Gemini (Google AI Studio):**
1. Go to https://aistudio.google.com
2. Click "Get API Key" → Create key
3. Free: 10 req/min, 500 req/day on `gemini-2.5-flash`

**Groq:**
1. Go to https://console.groq.com
2. Sign up (no credit card)
3. API Keys → Create Key
4. Free: 30 req/min, 1000 req/day on `llama-3.3-70b-versatile`