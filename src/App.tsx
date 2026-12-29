import { Navigate, Route, Routes } from "react-router-dom";
import { Dashboard } from "./pages/Dashboard";
import { Landing } from "./pages/Landing";
import { Auth } from "./pages/Auth";
import { Assistant } from "./pages/Assistant";
import { Library } from "./pages/Library";
import { Summaries } from "./pages/Summaries";
import { Audio } from "./pages/Audio";
import { Reader } from "./pages/Reader";
import { PastQuestions } from "./pages/PastQuestions";
import { Quizzes } from "./pages/Quizzes";
import { Research } from "./pages/Research";
import { Offline } from "./pages/Offline";
import { Settings } from "./pages/Settings";
import { Profile } from "./pages/Profile";
import { Admin } from "./pages/Admin";
import { Shell } from "./components/Shell";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/dashboard" element={<Shell><Dashboard /></Shell>} />
      <Route path="/assistant" element={<Shell><Assistant /></Shell>} />
      <Route path="/library" element={<Shell><Library /></Shell>} />
      <Route path="/summaries" element={<Shell><Summaries /></Shell>} />
      <Route path="/audio" element={<Shell><Audio /></Shell>} />
      <Route path="/reader" element={<Shell><Reader /></Shell>} />
      <Route path="/past-questions" element={<Shell><PastQuestions /></Shell>} />
      <Route path="/quizzes" element={<Shell><Quizzes /></Shell>} />
      <Route path="/research" element={<Shell><Research /></Shell>} />
      <Route path="/settings" element={<Shell><Settings /></Shell>} />
      <Route path="/offline" element={<Shell><Offline /></Shell>} />
      <Route path="/profile" element={<Shell><Profile /></Shell>} />
      <Route path="/admin" element={<Shell><Admin /></Shell>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
