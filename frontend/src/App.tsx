import { Navigate, Route, Routes } from "react-router-dom";
import Chat from "./components/Chat/AgentChat";
import Home from "./pages/Home";

import { v4 as uuidv4 } from "uuid";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/support-agent" />} />
      <Route path="/support-agent" element={<Home />} />
      <Route path="/support-agent/chat/:threadId" element={<Chat />} />
      <Route path="/support-agent/chat" element={<Navigate to={`${uuidv4()}`} />} />
    </Routes>
  )
}

export default App
