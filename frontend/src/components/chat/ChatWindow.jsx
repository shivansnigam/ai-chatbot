import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchMemory } from "../../api/memory";
import { useSessionStore } from "../../store/sessionStore";
import MessageBubble from "./MessageBubble";
import Skeleton from "../common/Skeleton";

export default function ChatWindow({ liveMessages }) {
  const sessionId = useSessionStore((s) => s.currentSessionId);
  const bottomRef = useRef(null);

  const { data, isLoading } = useQuery({
    queryKey: ["memory", sessionId],
    queryFn: () => fetchMemory(sessionId),
    enabled: !!sessionId,
  });

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [data, liveMessages]);

  if (!sessionId) {
    return (
      <div className="chat-messages d-flex align-items-center justify-content-center">
        <p className="text-muted small mb-0">
          Select or create a session to start chatting.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="chat-messages d-flex flex-column gap-2">
        <Skeleton className="w-75" />
        <Skeleton className="w-50" />
        <Skeleton className="w-100" />
      </div>
    );
  }

  const history = data?.messages || [];
  const allMessages = [...history, ...liveMessages];

  return (
    <div className="chat-messages">
      {allMessages.map((m, idx) => (
        <MessageBubble key={idx} role={m.role} text={m.text} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
