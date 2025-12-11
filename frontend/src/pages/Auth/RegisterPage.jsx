import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { registerUser } from "../../api/auth";
import { useAuthStore } from "../../store/authStore";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const { mutate, isLoading, error: apiError } = useMutation({
    mutationFn: () => registerUser({ name, email, password }),
    onSuccess: (data) => {
      login(data);
      navigate("/chat");
    },
  });

  const validateForm = () => {
    let valid = true;
    setNameError("");
    setEmailError("");
    setPasswordError("");

    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError("Name is required");
      valid = false;
    } else if (trimmedName.length < 3) {
      setNameError("Name must be at least 3 characters");
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError("Email is required");
      valid = false;
    } else if (!emailRegex.test(trimmedEmail)) {
      setEmailError("Please enter a valid email");
      valid = false;
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/;
    if (!password) {
      setPasswordError("Password is required");
      valid = false;
    } else if (!passwordRegex.test(password)) {
      setPasswordError("Password must be 8–64 chars and include a letter and a number");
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
        <h5>Create your account</h5>

        {apiError && (
          <p className="text-danger small">
            {apiError.response?.data?.detail ||
              apiError.response?.data?.message ||
              "Registration failed"}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mb-2">
          <div className="mb-2">
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
            {nameError && <small className="field-error">{nameError}</small>}
          </div>

          <div className="mb-2">
            <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            {emailError && <small className="field-error">{emailError}</small>}
          </div>

          <div className="mb-2">
            <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            {passwordError && <small className="field-error">{passwordError}</small>}
          </div>

          <Button className="btn-primary mt-2" type="submit" disabled={isLoading}>
            {isLoading ? "Creating..." : "Register"}
          </Button>
        </form>

        <p className="small-muted mb-0">
          Already have an account? <Link to="/login" style={{ color: "inherit", fontWeight: 700 }}>Login</Link>
        </p>
      </div>
    </div>
  );
}