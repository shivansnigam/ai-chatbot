import Button from "../common/Button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createSession } from "../../api/sessions";
import { useSessionStore } from "../../store/sessionStore";

export default function NewSessionButton() {
  const queryClient = useQueryClient();
  const setSession = useSessionStore((s) => s.setSession);

  const { mutate, isLoading } = useMutation({
    mutationFn: createSession,
    onSuccess: (data) => {
      setSession(data.session_id);
      queryClient.invalidateQueries(["sessions"]);
      queryClient.invalidateQueries(["memory", data.session_id]);
    },
  });

  return (
    <Button
      className="w-100 mb-3"
      onClick={() => mutate()}
      disabled={isLoading}
    >
      {isLoading ? "Creating..." : "New chat"}
    </Button>
  );
}
