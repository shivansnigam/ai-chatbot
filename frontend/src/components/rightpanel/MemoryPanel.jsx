import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchMemory, clearMemory } from "../../api/memory";
import { useSessionStore } from "../../store/sessionStore";
import Skeleton from "../common/Skeleton";
import Button from "../common/Button";

export default function MemoryPanel() {
  const sessionId = useSessionStore((s) => s.currentSessionId);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["memory-panel", sessionId],
    queryFn: () => fetchMemory(sessionId),
    enabled: !!sessionId,
  });

  const { mutate, isLoading: clearing } = useMutation({
    mutationFn: () => clearMemory(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries(["memory-panel", sessionId]);
      queryClient.invalidateQueries(["memory", sessionId]);
    },
  });

  if (!sessionId) {
    return (
      <div className="p-3">
        <p className="text-muted small mb-0">
          Select a session to see memory.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-3 d-flex flex-column gap-2">
        <Skeleton className="w-75" />
        <Skeleton className="w-50" />
      </div>
    );
  }

  const messages = data?.messages || [];

  return (
    <div className="h-100 d-flex flex-column">
      <div className="d-flex justify-content-between align-items-center border-bottom px-3 py-2">
        <span className="fw-semibold small">Session memory</span>
        <Button
          className="btn-sm btn-danger"
          onClick={() => mutate()}
          disabled={clearing}
        >
          {clearing ? "Clearing..." : "Clear"}
        </Button>
      </div>
      <div className="px-3 py-2 panel-scroll small">
        {messages.length === 0 && (
          <p className="text-muted mb-0">No memory yet.</p>
        )}
        {messages.map((m, idx) => (
          <div key={idx} className="mb-1">
            <span className="fw-semibold">{m.role}:</span> {m.text}
          </div>
        ))}
      </div>
    </div>
  );
}
