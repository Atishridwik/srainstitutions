"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, messageOf, write } from "./school-admin-api";

export default function ForgotPassword({ label }: { label: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const username = new FormData(event.currentTarget).get("username");
    setBusy(true);
    setMessage("");
    try {
      await api("/api/access/password-reset", write("POST", { username }));
      setSubmitted(true);
      setMessage(
        "If your account is approved for this portal, your request is with Super Admin. Contact them to verify your identity and arrange your new password.",
      );
    } catch (error) {
      setMessage(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-card">
      <p className="eyebrow">{label}</p>
      <h1>Forgot password</h1>
      {!submitted && (
        <>
          <p>Enter your username to request a password reset.</p>
          <form method="post" onSubmit={submit}>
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
            <button disabled={busy}>
              {busy ? "Sending…" : "Request password reset"}
            </button>
          </form>
        </>
      )}
      <p role="status">{message}</p>
      <Link href="/login" prefetch={false}>
        Back to login
      </Link>
    </main>
  );
}
