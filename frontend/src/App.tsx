import { Navigate, Route, Routes } from "react-router-dom";
import Chat from "./components/Chat/AgentChat";
import Home from "./pages/Home";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/support-agent" />} />
      <Route path="/support-agent" element={<Home />} />
      <Route path="/support-agent/chat/:threadId" element={<Chat />} />
    </Routes>
  )
}

export default App
