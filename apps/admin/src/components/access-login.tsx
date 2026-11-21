"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
export default function AccessLogin({
  register = false,
  label,
}: {
  register?: boolean;
  label: string;
}) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [mfa, setMfa] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const username = String(fields.username || "")
        .trim()
        .toLowerCase();
      const path = mfa
        ? "two-factor/verify-totp"
        : register
          ? "sign-up/email"
          : "sign-in/username";
      const payload = mfa
        ? { code: fields.code }
        : register
          ? {
              username,
              password: fields.password,
              email: username + "@accounts.invalid",
              name: username,
            }
          : { username, password: fields.password };
      const response = await fetch("/api/auth/" + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        if (register && ["USERNAME_IS_ALREADY_TAKEN", "USER_ALREADY_EXISTS", "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"].includes(result.code))
          throw new Error("This username already exists. Sign in or request a password reset.");
        throw new Error(result.message || "Unable to sign in.");
      }
      if (result.twoFactorRedirect) {
        setMfa(true);
        return;
      }
      window.location.assign("/");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Authentication is temporarily unavailable.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-card">
      <p className="eyebrow">{label}</p>
      <h1>
        {mfa
          ? "Verify your sign-in"
          : register
            ? "Create account"
            : "Welcome back"}
      </h1>
      <p>
        {register
          ? "Your account joins the waitlist. A Super Admin will approve it and assign your school access."
          : "Sign in with your approved username and password."}
      </p>
      <form method="post" onSubmit={submit}>
        {mfa ? (
          <label>
            Authenticator code
            <input
              name="code"
              required
              inputMode="numeric"
              pattern="[0-9]{6}"
              autoComplete="one-time-code"
            />
          </label>
        ) : (
          <>
            <label>
              Username
              <input
                name="username"
                required
                minLength={3}
                maxLength={30}
                pattern="[A-Za-z0-9][A-Za-z0-9_]{2,29}"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                required
                minLength={register ? 8 : undefined}
                maxLength={128}
                autoComplete={register ? "new-password" : "current-password"}
                aria-describedby={register ? "password-length-help" : undefined}
              />
            </label>
            {register && <small id="password-length-help">Use at least 8 characters.</small>}
          </>
        )}
        <button disabled={busy}>
          {busy
            ? "Please wait…"
            : register
              ? "Create account"
              : mfa
                ? "Verify"
                : "Log in"}
        </button>
      </form>
      <p role="status">{message}</p>
      {!register && !mfa && (
        <div className="auth-recovery-link">
          <Link prefetch={false} href="/forgot-password" className="secondary">Forgot password?</Link>
        </div>
      )}
      <Link prefetch={false} href={register ? "/login" : "/register"}>
        {register ? "Already registered? Log in" : "Create account"}
      </Link>
      <p>
        <small>
          Usernames are unique across both schools. Passwords are securely
          hashed by Better Auth.
        </small>
      </p>
    </main>
  );
}
