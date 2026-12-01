import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { COLORS, inputStyle, FieldLabel } from "./ui";

export function Login() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError("");
    setInfo("");
    if (!email || !password) {
      setError("Enter an email and password.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await signIn(email, password);
        if (error) throw error;
      } else {
        const { error } = await signUp(email, password);
        if (error) throw error;
        setInfo("Account created. If email confirmation is on in your Supabase project, check your inbox, then sign in.");
      }
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.text, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', system-ui, sans-serif" }} className="p-5">
      <div style={{ width: 360, maxWidth: "100%", background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 8, padding: 28 }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: COLORS.sub, letterSpacing: 1.5 }}>FLIGHT BOARD</div>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 18 }}>{mode === "signin" ? "Sign in" : "Create account"}</div>

        <div className="flex flex-col gap-3">
          <div>
            <FieldLabel>Email</FieldLabel>
            <input style={inputStyle} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <FieldLabel>Password</FieldLabel>
            <input style={inputStyle} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" onKeyDown={(e) => e.key === "Enter" && submit()} />
          </div>
          {error && <div style={{ color: COLORS.red, fontSize: 12.5 }}>{error}</div>}
          {info && <div style={{ color: COLORS.green, fontSize: 12.5 }}>{info}</div>}
          <button
            onClick={submit}
            disabled={busy}
            style={{ padding: "10px 0", borderRadius: 4, border: "none", background: COLORS.cyan, color: "#082027", fontWeight: 600, fontSize: 13.5, opacity: busy ? 0.6 : 1 }}
          >
            {busy ? "Working…" : mode === "signin" ? "Sign in" : "Sign up"}
          </button>
          <button
            onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); setInfo(""); }}
            style={{ fontSize: 12.5, color: COLORS.sub, textAlign: "center" }}
          >
            {mode === "signin" ? "Need an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
