import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { loginUser } from "../../api/auth";
import { useAuthStore } from "../../store/authStore";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const { mutate, isLoading, error: apiError } = useMutation({
    mutationFn: () => loginUser({ email, password }),
    onSuccess: (data) => {
      login(data);
      navigate("/chat");
    },
  });

  const validateForm = () => {
    let valid = true;
    setEmailError("");
    setPasswordError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError("Email is required");
      valid = false;
    } else if (!emailRegex.test(trimmedEmail)) {
      setEmailError("Please enter a valid email");
      valid = false;
    }

    if (!password) {
      setPasswordError("Password is required");
      valid = false;
    }

    return valid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    mutate();
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h5>Login to chatbot</h5>

        {apiError && (
          <p className="text-danger small">
            {apiError.response?.data?.detail ||
              apiError.response?.data?.message ||
              "Login failed"}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mb-2">
          <div className="mb-2">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {emailError && <small className="field-error">{emailError}</small>}
          </div>

          <div className="mb-2">
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {passwordError && <small className="field-error">{passwordError}</small>}
          </div>

          <Button className="btn-primary mt-2" type="submit" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <p className="small-muted mb-0">
          New here? <Link to="/register" style={{ color: "inherit", fontWeight: 700 }}>Create account</Link>
        </p>
      </div>
    </div>
  );
}