"use client";
import { useEffect, useState } from "react";
import type { AccessAccount } from "@sra/platform/convex";
type Account = {
  id: string;
  username: string;
  status: string;
  role: "superadmin" | "admin";
  school: string | null;
  createdAt: number;
};
export default function SuperAdmin({
  user,
  links,
}: {
  user: AccessAccount;
  links: { international: string; littlebuds: string };
}) {
  const [accounts, setAccounts] = useState<Account[]>([]),
    [message, setMessage] = useState(""),
    [version, setVersion] = useState(0),
    [busy, setBusy] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const pending = accounts.filter((account) => account.status === "pending");
  const visibleAccounts = showAll ? accounts : pending;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/access?accounts=1", { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !Array.isArray(result)) throw new Error(result.error || "Could not load accounts.");
        setAccounts(result);
        setLoadState("ready");
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setLoadState("error");
          setMessage(error.message);
        }
      });
    return () => controller.abort();
  }, [version]);

  function refreshAccounts() {
    setLoadState("loading");
    setVersion((current) => current + 1);
  }

  async function review(account: Account, status: string) {
    setBusy(account.id);
    setMessage("");
    try {
      const response = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: account.id,
          status,
          role: account.role,
          ...(account.role === "admin"
            ? { school: account.school || "international" }
            : {}),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setMessage("Account access updated.");
      refreshAccounts();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Update failed.");
    } finally {
      setBusy("");
    }
  }
  return (
    <main className="super-dashboard">
      <header className="panel-title">
        <div>
          <p className="eyebrow">SRA Administration</p>
          <h1>Super Admin</h1>
          <p>Signed in as {user.username}</p>
        </div>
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
      </header>
      <div className="school-portals">
        <a href={links.littlebuds} className="panel">
          <h2>SRA Little Buds Academy</h2>
          <p>Open school administration →</p>
        </a>
        <a href={links.international} className="panel">
          <h2>SRA International School</h2>
          <p>Open school administration →</p>
        </a>
      </div>
      <section className="panel">
        <div className="panel-title">
          <h2>{showAll ? "All admin accounts" : "Admin waitlist"}</h2>
          <div className="actions">
            <button className="secondary" onClick={() => setShowAll(!showAll)}>
              {showAll ? `Waitlist (${pending.length})` : "View all accounts"}
            </button>
            <button className="secondary" disabled={loadState === "loading"} onClick={() => { setMessage(""); refreshAccounts(); }}>
              Refresh accounts
            </button>
          </div>
        </div>
        <p>
          New accounts stay on the waitlist until approved. School Admins have
          access to their assigned school only.
        </p>
        <p role="status">{loadState === "loading" ? "Loading accounts…" : message}</p>
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Account approvals"
        >
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Status</th>
                <th>Role</th>
                <th>School</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loadState === "ready" && visibleAccounts.map((account) => (
                <tr key={account.id}>
                  <td>{account.username}</td>
                  <td>
                    <span className="badge">{account.status}</span>
                  </td>
                  <td>
                    <select
                      aria-label={`Role for ${account.username}`}
                      value={account.role}
                      onChange={(e) =>
                        setAccounts((rows) =>
                          rows.map((row) =>
                            row.id === account.id
                              ? {
                                  ...row,
                                  role: e.target.value as Account["role"],
                                }
                              : row,
                          ),
                        )
                      }
                    >
                      <option value="admin">School Admin</option>
                      <option value="superadmin">Super Admin</option>
                    </select>
                  </td>
                  <td>
                    {account.role === "superadmin" ? (
                      "Both schools"
                    ) : (
                      <select
                        aria-label={`School for ${account.username}`}
                        value={account.school || "international"}
                        onChange={(e) =>
                          setAccounts((rows) =>
                            rows.map((row) =>
                              row.id === account.id
                                ? { ...row, school: e.target.value }
                                : row,
                            ),
                          )
                        }
                      >
                        <option value="international">SRA International</option>
                        <option value="littlebuds">SRA Little Buds</option>
                      </select>
                    )}
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        disabled={busy === account.id}
                        onClick={() => review(account, "approved")}
                      >
                        {account.status === "approved"
                          ? "Save role"
                          : "Approve"}
                      </button>
                      <button
                        className="secondary"
                        disabled={busy === account.id}
                        onClick={() =>
                          review(
                            account,
                            account.status === "pending"
                              ? "rejected"
                              : "suspended",
                          )
                        }
                      >
                        {account.status === "pending" ? "Reject" : "Suspend"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {loadState === "ready" && !visibleAccounts.length && (
          <p className="empty">{showAll ? "No accounts to display." : "No accounts are waiting for approval."}</p>
        )}
      </section>
    </main>
  );
}
