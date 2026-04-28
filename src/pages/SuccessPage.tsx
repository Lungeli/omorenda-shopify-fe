import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { listOrders, type Order } from "../api/orders";
import { SiteHeader } from "../components/SiteHeader";

type ViewState =
  | { kind: "idle" }
  | { kind: "missingParams" }
  | { kind: "polling"; attempts: number }
  | { kind: "found"; order: Order }
  | { kind: "error"; message: string };

function isTerminalStatus(status: Order["status"]): boolean {
  return status === "SHOPIFY_CREATED" || status === "REFUNDED" || status === "SHOPIFY_FAILED";
}

export function SuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = useMemo(() => searchParams.get("session_id") ?? "", [searchParams]);
  const email = useMemo(() => searchParams.get("email") ?? "", [searchParams]);

  const [state, setState] = useState<ViewState>({ kind: "idle" });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    async function tick(attempts: number) {
      try {
        setState({ kind: "polling", attempts });
        const orders = await listOrders();
        const match = orders.find((o) => o.stripeSessionId === sessionId) ?? null;
        if (!match) {
          if (attempts >= 30) {
            setState({
              kind: "error",
              message:
                "Payment succeeded, but the order hasn't appeared in the database yet. It may still be processing — check your orders in a minute.",
            });
            return;
          }
          timerRef.current = window.setTimeout(() => void tick(attempts + 1), 2000);
          return;
        }

        setState({ kind: "found", order: match });

        if (!isTerminalStatus(match.status) && attempts < 30) {
          timerRef.current = window.setTimeout(() => void tick(attempts + 1), 2000);
        }
      } catch (e) {
        setState({ kind: "error", message: e instanceof Error ? e.message : "Failed to load order status" });
      }
    }

    if (!sessionId || !email) {
      setState({ kind: "missingParams" });
      return;
    }

    void tick(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, email]);

  const body = (() => {
    if (state.kind === "missingParams") {
      return (
        <div>
          <p style={{ color: "crimson" }}>Missing required URL params.</p>
          <p style={{ color: "var(--muted-fg)", fontSize: 13 }}>
            Expected <code>session_id</code> and <code>email</code>.
          </p>
          <p style={{ marginTop: 12 }}>
            <Link to="/" style={{ color: "var(--fg)", fontWeight: 900 }}>Back to shop</Link>
          </p>
        </div>
      );
    }

    if (state.kind === "polling") {
      return (
        <div>
          <p style={{ color: "var(--fg)", fontWeight: 950, margin: 0 }}>Payment received.</p>
          <p style={{ color: "var(--muted-fg)", marginTop: 8 }}>
            Creating your Shopify order… (attempt {state.attempts + 1}/31)
          </p>
          <p style={{ color: "var(--muted-fg)", fontSize: 13 }}>
            Stripe session: <code>{sessionId}</code>
          </p>
        </div>
      );
    }

    if (state.kind === "found") {
      const o = state.order;
      return (
        <div>
          <p style={{ color: "var(--fg)", fontWeight: 950, margin: 0 }}>Thanks — your payment went through.</p>
          <p style={{ color: "var(--muted-fg)", marginTop: 8 }}>
            Status: <strong style={{ color: "var(--fg)" }}>{o.status}</strong>
          </p>

          <div className="sh-card" style={{ marginTop: 12, padding: 14 }}>
            <div style={{ fontSize: 12, color: "var(--muted-fg)", fontWeight: 900 }}>Order</div>
            <div style={{ fontWeight: 950, color: "var(--fg)" }}>
              <code>{o.id}</code>
            </div>
            <div style={{ marginTop: 10, fontSize: 12, color: "var(--muted-fg)" }}>
              Stripe session: <code>{o.stripeSessionId}</code>
            </div>
            {o.shopifyOrderId ? (
              <div style={{ marginTop: 6, fontSize: 12, color: "var(--muted-fg)" }}>
                Shopify order: <code>{o.shopifyOrderId}</code>
              </div>
            ) : null}
          </div>

          <p style={{ marginTop: 14 }}>
            <Link to="/orders" style={{ color: "var(--fg)", fontWeight: 900 }}>
              View all orders
            </Link>
          </p>
        </div>
      );
    }

    if (state.kind === "error") {
      return (
        <div>
          <p style={{ color: "crimson" }}>{state.message}</p>
          <p style={{ marginTop: 12 }}>
            <Link to="/orders" style={{ color: "var(--fg)", fontWeight: 900 }}>
              Go to orders
            </Link>
          </p>
        </div>
      );
    }

    return null;
  })();

  return (
    <div className="sh-container">
      <SiteHeader
        pageTitle="Checkout success"
        left={
          <Link to="/" style={{ color: "var(--fg)", textDecoration: "none", fontWeight: 900 }}>
            ← Back to shop
          </Link>
        }
      />
      {body}
    </div>
  );
}

