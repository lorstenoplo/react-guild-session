import { DebateProvider } from "./context/DebateContext";
import { TopicInput } from "./components/TopicInput";
import { DebateArena } from "./components/DebateArena";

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
