"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
export default function Login({ mode }: { mode: string }) {
  const router = useRouter();
  const [twoFactor, setTwoFactor] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const reset = mode === "reset-password",
      forgot = mode === "forgot-password";
    const endpoint = twoFactor
      ? recovery
        ? "two-factor/verify-backup-code"
        : "two-factor/verify-totp"
      : reset
        ? "reset-password"
        : forgot
          ? "request-password-reset"
          : "sign-in/email";
    const data = twoFactor
      ? { code: fields.code }
      : reset
        ? {
            newPassword: fields.password,
            token: new URLSearchParams(location.search).get("token"),
          }
        : forgot
          ? {
              email: fields.email,
              redirectTo: location.origin + "/reset-password",
            }
          : fields;
    try {
      const r = await fetch("/api/auth/" + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await r.json();
      if (!r.ok)
        setMessage(
          result.message || result.error || "Unable to complete the request.",
        );
      else if (result.twoFactorRedirect) setTwoFactor(true);
      else if (!reset && !forgot) {
        const profileResponse = await fetch("/api/manage/account");
        const profile = await profileResponse.json();
        if (!profileResponse.ok) {
          setMessage(
            profile.error ||
              "Your staff account is unavailable. Contact the school administrator.",
          );
          return;
        }
        router.push(
          profile.requiresMfa
            ? "/account"
            : profile.role === "Content Editor"
              ? "/website"
              : profile.role === "Marketing Analyst"
                ? "/marketing"
                : "/",
        );
        router.refresh();
      } else
        setMessage(
          reset
            ? "Password updated. You can sign in."
            : "If this account is eligible, a password reset email will be sent.",
        );
    } catch {
      setMessage("Authentication is temporarily unavailable.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-card">
      <img
        src="/images/logo.webp"
        alt="SRA International School"
        width="110"
        height="110"
      />
      <p className="eyebrow">School administration</p>
      <h1>
        {mode === "login"
          ? "Welcome back"
          : mode === "forgot-password"
            ? "Reset your password"
            : "Choose a new password"}
      </h1>
      <form onSubmit={submit} method="post">
        {twoFactor && (
          <label>
            {recovery ? "Recovery code" : "Authenticator code"}
            <input
              name="code"
              inputMode={recovery ? "text" : "numeric"}
              pattern={recovery ? undefined : "[0-9]{6}"}
              required
              autoComplete="one-time-code"
            />
          </label>
        )}
        {!twoFactor && mode !== "reset-password" && (
          <label>
            Email address
            <input name="email" type="email" required autoComplete="username" />
          </label>
        )}
        {!twoFactor && mode !== "forgot-password" && (
          <label>
            Password
            <input
              name="password"
              type="password"
              minLength={mode === "reset-password" ? 8 : undefined}
              maxLength={128}
              required
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
            />
          </label>
        )}
        <button disabled={busy}>
          {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Continue"}
        </button>
      </form>
      {twoFactor && (
        <button
          type="button"
          className="secondary"
          onClick={() => setRecovery(!recovery)}
        >
          {recovery ? "Use authenticator instead" : "Use a recovery code"}
        </button>
      )}
      <p role="status">{message}</p>
      <Link
        prefetch={false}
        href={mode === "login" ? "/forgot-password" : "/login"}
      >
        {mode === "login" ? "Forgot password?" : "Back to sign in"}
      </Link>
    </main>
  );
}
