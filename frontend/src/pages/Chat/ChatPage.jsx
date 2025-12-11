// src/pages/Chat/ChatPage.jsx
import { useState, useEffect } from "react";
import PageShell from "../../components/layout/PageShell";
import NewSessionButton from "../../components/sidebar/NewSessionButton";
import SessionList from "../../components/sidebar/SessionList";
import ChatWindow from "../../components/chat/ChatWindow";
import ChatInput from "../../components/chat/ChatInput";
import KnowledgePanel from "../../components/rightpanel/KnowledgePanel";
import MemoryPanel from "../../components/rightpanel/MemoryPanel";
import { useSessionStore } from "../../store/sessionStore";

export default function ChatPage() {
  const [liveMessages, setLiveMessages] = useState([]);
  const [usedKnowledge, setUsedKnowledge] = useState([]);
  const currentSessionId = useSessionStore((s) => s.currentSessionId);

  // Clear live UI messages and used-knowledge when the session changes
  useEffect(() => {
    setLiveMessages([]);
    setUsedKnowledge([]);
  }, [currentSessionId]);

  const handleNewMessage = (msg) => {
    setLiveMessages((prev) => [...prev, msg]);
  };

  const handleUsedKnowledge = (items) => {
    setUsedKnowledge(items || []);
  };

  return (
    <PageShell>
      <aside className="chat-sidebar p-3">
        <NewSessionButton />
        <div className="flex-grow-1 overflow-auto">
          <SessionList />
        </div>
      </aside>

      <section className="chat-main">
        <ChatWindow liveMessages={liveMessages} />
        <ChatInput
          onNewMessage={handleNewMessage}
          onUsedKnowledge={handleUsedKnowledge}
        />
      </section>

      <aside className="chat-right-panel">
        <div className="right-panel-top">
          <KnowledgePanel usedKnowledge={usedKnowledge} />
        </div>
        <div className="right-panel-bottom">
          <MemoryPanel />
        </div>
      </aside>
    </PageShell>
  );
}