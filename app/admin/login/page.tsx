"use client";
import { useState } from "react";
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result = await r.json().catch(() => ({}));
      if (r.ok) {
        // A full navigation waits for the browser to commit the Set-Cookie
        // header before the protected dashboard request reaches middleware.
        window.location.assign("/admin");
        return;
      }
      else setError(result.error || "Invalid email or password");
    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-page">
      <div className="login-card">
        <img src="/brand/logo.jpg" alt="Viral Bargarh" />
        <p className="kicker">EDITORIAL CMS</p>
        <h1>Sign in</h1>
        <p>Manage news, breaking updates, authors and media.</p>
        <form onSubmit={submit}>
          <label>
            Email
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
            />
          </label>
          <label>
            Password
            <input
              
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
            />
          </label>
          {error && <div className="form-error">{error}</div>}
          <button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      </div>
    </main>
  );
}
