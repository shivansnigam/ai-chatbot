export default function MessageBubble({ role, text }) {
  const isUser = role === "user";

  if (isUser) {
    return (
      <div className="message-row-user">
        <div className="message-bubble-user">{text}</div>
      </div>
    );
  }

  return (
    <div className="message-row-assistant">
      <div className="message-bubble-assistant">{text}</div>
    </div>
  );
}
