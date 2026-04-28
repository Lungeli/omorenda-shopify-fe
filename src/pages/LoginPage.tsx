import { useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { SiteHeader } from "../components/SiteHeader";
import { AuthGate } from "../components/AuthGate";
import { useAuth } from "../auth/AuthContext";

export function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const mode = useMemo(() => (params.get("mode") === "signup" ? "signup" : "login"), [params]);

  useEffect(() => {
    if (!isLoading && isAuthenticated) navigate("/");
  }, [isLoading, isAuthenticated, navigate]);

  return (
    <div className="sh-container">
      <SiteHeader pageTitle="Login" subtitle="Login to continue." />

      <AuthGate
        title={mode === "signup" ? "Create your account" : "Welcome back"}
        subtitle="Email + password only (stored in local DB)."
        defaultMode={mode}
      />
    </div>
  );
}

