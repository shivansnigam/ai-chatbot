import Button from "../common/Button";
import { useAuthStore } from "../../store/authStore";

export default function Navbar() {
  const { isAuthenticated, logout } = useAuthStore();

  return (
    <header className="border-bottom ">
      <div className="container-fluid d-flex justify-content-between align-items-center py-2 px-3">
        <span className="fw-semibold small">AI Knowledge Chatbot</span>
        {isAuthenticated && (
          <Button
            className="btn-outline-secondary btn-sm"
            onClick={logout}
          >
            Logout
          </Button>
        )}
      </div>
    </header>
  );
}
