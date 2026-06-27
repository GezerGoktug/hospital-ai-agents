import { Navigate, Route, Routes } from "react-router-dom";
import AgentMainPage from "./components/Home/AgentMainPage";
import Chat from "./components/Chat/AgentChat";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/support-agent" />} />
      <Route path="/support-agent" element={<AgentMainPage />} />
      <Route path="/support-agent/chat/:threadId" element={<Chat />} />
    </Routes>
  )
}

export default App
