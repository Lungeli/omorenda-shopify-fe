import { useState } from "react";
import { useAuth } from "../auth/AuthContext";

export function AuthGate({
  title = "Login required",
  subtitle = "Please login or create an account to continue.",
  defaultMode = "login",
}: {
  title?: string;
  subtitle?: string;
  defaultMode?: "login" | "signup";
}) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(defaultMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(email, password);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="sh-card" style={{ padding: 16 }}>
      <h2 style={{ margin: 0, fontSize: 16, color: "var(--fg)", fontWeight: 900 }}>{title}</h2>
      <p style={{ marginTop: 8, marginBottom: 0, color: "var(--muted-fg)", fontSize: 13 }}>{subtitle}</p>

      <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
        <button
          type="button"
          onClick={() => setMode("login")}
          className={mode === "login" ? "sh-btn sh-btnPrimary" : "sh-btn"}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={mode === "signup" ? "sh-btn sh-btnPrimary" : "sh-btn"}
        >
          Sign up
        </button>
      </div>

      <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
        <label style={{ fontSize: 12, color: "var(--muted-fg)", fontWeight: 900 }}>
          Email
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={{
              display: "block",
              marginTop: 6,
              width: "100%",
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid var(--border)",
              outline: "none",
              background: "white",
            }}
            autoComplete="email"
          />
        </label>
        <label style={{ fontSize: 12, color: "var(--muted-fg)", fontWeight: 900 }}>
          Password
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="min 8 characters"
            type="password"
            style={{
              display: "block",
              marginTop: 6,
              width: "100%",
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid var(--border)",
              outline: "none",
              background: "white",
            }}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
        </label>

        {error ? <p style={{ margin: 0, color: "crimson", fontSize: 13 }}>{error}</p> : null}

        <button
          type="button"
          onClick={() => void submit()}
          disabled={loading || !email.includes("@") || password.length < 8}
          className="sh-btn sh-btnPrimary"
          style={{
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading || !email.includes("@") || password.length < 8 ? 0.6 : 1,
          }}
        >
          {loading ? "Please wait…" : mode === "login" ? "Login" : "Create account"}
        </button>
      </div>
    </div>
  );
}

