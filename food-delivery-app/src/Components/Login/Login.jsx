import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const Login = ({ onLogin }) => {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ name: "", mobile: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const API = import.meta.env.VITE_API_URL;

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "register") {
      if (!form.name.trim()) return setError("Please enter your name.");
      if (form.mobile.replace(/\D/g, "").length < 10) return setError("Enter a valid 10-digit mobile number.");
      if (form.password.length < 6) return setError("Password must be at least 6 characters.");
      if (form.password !== form.confirm) return setError("Passwords do not match.");
    } else {
      if (!form.mobile.trim()) return setError("Please enter your mobile number.");
      if (!form.password) return setError("Please enter your password.");
    }

    setLoading(true);
    try {
      const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
      const body = mode === "register"
        ? { name: form.name, mobile: form.mobile, password: form.password }
        : { mobile: form.mobile, password: form.password };

      const res = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("user", JSON.stringify(data.user));
      onLogin(data.user);
      navigate("/home");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode((m) => (m === "login" ? "register" : "login"));
    setError("");
    setForm({ name: "", mobile: "", password: "", confirm: "" });
  };

  return (
    <div className="login-container">
      <div className="login-glass-card">

        {/* Logo / Icon */}
        <div className="login-logo">🍔</div>

        <h2 className="login-title">
          {mode === "login" ? "Welcome Back" : "Create Account"}
        </h2>
        <p className="login-subtitle">
          {mode === "login"
            ? "Sign in to continue ordering"
            : "Join us and start ordering"}
        </p>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">

          {/* Name — register only */}
          {mode === "register" && (
            <div className="input-group">
              <span className="input-icon">👤</span>
              <input
                id="reg-name"
                name="name"
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={update}
                className="login-input"
                autoComplete="name"
                autoFocus
              />
            </div>
          )}

          {/* Mobile */}
          <div className="input-group">
            <span className="input-icon">📱</span>
            <input
              id="login-mobile"
              name="mobile"
              type="tel"
              placeholder="Mobile Number"
              value={form.mobile}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  mobile: e.target.value.replace(/[^\d+]/g, "").slice(0, 13),
                }))
              }
              className="login-input"
              autoComplete="tel"
              autoFocus={mode === "login"}
            />
          </div>

          {/* Password */}
          <div className="input-group">
            <span className="input-icon">🔒</span>
            <input
              id="login-password"
              name="password"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={update}
              className="login-input"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
            />
          </div>

          {/* Confirm Password — register only */}
          {mode === "register" && (
            <div className="input-group">
              <span className="input-icon">🔒</span>
              <input
                id="reg-confirm"
                name="confirm"
                type="password"
                placeholder="Confirm Password"
                value={form.confirm}
                onChange={update}
                className="login-input"
                autoComplete="new-password"
              />
            </div>
          )}

          <button type="submit" className="login-button" disabled={loading}>
            {loading
              ? "Please wait…"
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        {/* Switch mode */}
        <p className="login-switch-text">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
          <button className="login-switch-btn" onClick={switchMode}>
            {mode === "login" ? "Register" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
