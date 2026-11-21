"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
export default function Login({ mode }: { mode: string }) {
  const router = useRouter();
  const reset = mode === "reset-password";
  const recoveryHelp = mode === "forgot-password";
  const [twoFactor, setTwoFactor] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const endpoint = twoFactor
      ? recovery
        ? "two-factor/verify-backup-code"
        : "two-factor/verify-totp"
      : reset
        ? "reset-password"
        : "sign-in/email";
    const data = twoFactor
      ? { code: fields.code }
      : reset
        ? {
            newPassword: fields.password,
            token: new URLSearchParams(location.search).get("token"),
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
      else if (!reset) {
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
      } else setMessage("Password updated. You can sign in.");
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
          : recoveryHelp
            ? "Password recovery"
            : "Choose a new password"}
      </h1>
      {recoveryHelp ? (
        <p>
          Contact your school administrator for help resetting your password.
        </p>
      ) : (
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
          {!twoFactor && !reset && (
            <label>
              Email address
              <input
                name="email"
                type="email"
                required
                autoComplete="username"
              />
            </label>
          )}
          {!twoFactor && (
            <label>
              Password
              <input
                name="password"
                type="password"
                minLength={reset ? 8 : undefined}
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
      )}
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
