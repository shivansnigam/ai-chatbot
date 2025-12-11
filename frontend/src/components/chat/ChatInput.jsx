import { useState } from "react";
import Button from "../common/Button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sendChatMessage } from "../../api/chat";
import { useSessionStore } from "../../store/sessionStore";

export default function ChatInput({ onNewMessage, onUsedKnowledge }) {
  const [value, setValue] = useState("");
  const sessionId = useSessionStore((s) => s.currentSessionId);
  const queryClient = useQueryClient();

  const { mutate, isLoading } = useMutation({
    mutationFn: ({ message }) => sendChatMessage({ sessionId, message }),
    onSuccess: (data, variables) => {
      onNewMessage({
        role: "user",
        text: variables.message,
      });
      onNewMessage({
        role: "assistant",
        text: data.reply,
      });
      onUsedKnowledge(data.used_knowledge || []);
      queryClient.invalidateQueries(["memory", sessionId]);
    },
  });

  const handleSend = () => {
    if (!value.trim() || !sessionId || isLoading) return;
    const msg = value.trim();
    setValue("");
    mutate({ message: msg });
  };

  return (
    <div className="chat-input-container d-flex gap-2 align-items-end">
      <textarea
        rows={1}
        className="form-control form-control-sm"
        placeholder="Type your message..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
      />
      <Button
        onClick={handleSend}
        disabled={!sessionId || isLoading}
      >
        {isLoading ? "Thinking..." : "Send"}
      </Button>
    </div>
  );
}
