"use client";
import { useState, type FormEvent } from "react";
export default function Mfa() {
  const [result, setResult] = useState<{
      totpURI?: string;
      backupCodes?: string[];
    }>({}),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>, endpoint: string) {
    event.preventDefault();
    setBusy(true);
    try {
      const body = Object.fromEntries(new FormData(event.currentTarget));
      const response = await fetch("/api/auth/two-factor/" + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(
          data.message || "Unable to update two-factor authentication.",
        );
        return;
      }
      if (endpoint === "enable") {
        setResult(data);
        setMessage(
          "Add the setup key to your authenticator, securely save the recovery codes, then verify a code below.",
        );
      } else {
        setMessage("Two-factor authentication verified.");
        setResult({});
      }
    } catch {
      setMessage(
        "Authentication is temporarily unavailable. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      <h2>Two-factor authentication</h2>
      <p>
        Required for privileged production administrators. Use an authenticator
        app and store recovery codes securely.
      </p>
      <form onSubmit={(e) => submit(e, "enable")} method="post">
        <label>
          Confirm current password
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
        </label>
        <button disabled={busy}>Set up authenticator</button>
      </form>
      {result.totpURI && (
        <>
          <label>
            Authenticator setup URI
            <textarea readOnly value={result.totpURI} />
          </label>
          <p>Recovery codes (shown only during setup):</p>
          <pre>{result.backupCodes?.join("\n")}</pre>
        </>
      )}
      <form onSubmit={(e) => submit(e, "verify-totp")} method="post">
        <label>
          Six-digit authenticator code
          <input
            name="code"
            inputMode="numeric"
            pattern="[0-9]{6}"
            required
            autoComplete="one-time-code"
          />
        </label>
        <button disabled={busy}>Verify authenticator</button>
      </form>
      <p role="status">{message}</p>
    </section>
  );
}
