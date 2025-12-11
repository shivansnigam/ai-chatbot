import { useQuery } from "@tanstack/react-query";
import { listSessions } from "../../api/sessions";
import { useSessionStore } from "../../store/sessionStore";
import Skeleton from "../common/Skeleton";

export default function SessionList() {
  const { data, isLoading } = useQuery({
    queryKey: ["sessions"],
    queryFn: listSessions,
  });

  const currentSessionId = useSessionStore((s) => s.currentSessionId);
  const setSession = useSessionStore((s) => s.setSession);

  if (isLoading) {
    return (
      <div className="d-flex flex-column gap-2">
        <Skeleton className="w-100" style={{ height: "24px" }} />
        <Skeleton className="w-75" style={{ height: "24px" }} />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <p className="text-muted small mb-0">
        No sessions yet.
      </p>
    );
  }

  return (
    <ul className="list-unstyled small mb-0">
      {data.map((s) => (
        <li
          key={s.session_id}
          className={`px-2 py-1 rounded mb-1 text-truncate ${
            currentSessionId === s.session_id
              ? ""
              : ""
          }`}
          role="button"
          onClick={() => setSession(s.session_id)}
        >
          <div className="fw-semibold">
            {s.session_id.slice(0, 8)}...
          </div>
          {s.created_at && (
            <div className="text-muted" style={{ fontSize: "0.7rem" }}>
              {new Date(s.created_at).toLocaleString()}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
