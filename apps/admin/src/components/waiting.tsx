"use client";
export default function Waiting({
  status,
  username,
}: {
  status: string;
  username: string;
}) {
  return (
    <main className="auth-card">
      <p className="eyebrow">SRA Administration</p>
      <h1>
        {status === "pending" ? "You’re on the waitlist" : "Access unavailable"}
      </h1>
      <p>
        {username},{" "}
        {status === "pending"
          ? "your account was created. A Super Admin must approve it and assign your school before you can enter an admin panel."
          : "your account is not approved for this administration panel. Contact your Super Admin."}
      </p>
      <button onClick={() => window.location.reload()}>
        Check approval status
      </button>
      <button
        className="secondary"
        onClick={async () => {
          await fetch("/api/auth/sign-out", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{}",
          });
          window.location.assign("/login");
        }}
      >
        Sign out
      </button>
    </main>
  );
}
