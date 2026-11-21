"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { AccessAccount } from "@sra/platform/convex";
import { api, messageOf, signOut, write } from "./school-admin-api";

type School = NonNullable<AccessAccount["school"]>;
type Account = {
  id: string;
  username: string;
  status: AccessAccount["status"];
  role: AccessAccount["role"];
  school: School | null;
};
type ResetRequest = Pick<Account, "id" | "username" | "role" | "school" | "status"> & {
  requestedAt: number;
};
type Tab = "users" | "waitlist" | "password-resets";
const resetEndpoint = "/api/access/password-reset";
const schoolNames: Record<School, string> = {
  international: "SRA International School",
  littlebuds: "SRA Little Buds Academy",
};
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export default function SuperAdmin({
  user,
  links,
}: {
  user: AccessAccount;
  links: Record<School, string>;
}) {
  const [tab, setTab] = useState<Tab>("users");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [requests, setRequests] = useState<ResetRequest[]>([]);
  const [selected, setSelected] = useState<ResetRequest | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [message, setMessage] = useState("");
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const init = { signal: controller.signal };
    Promise.all([
      api<Account[]>("/api/access?accounts=1", init),
      api<ResetRequest[]>(resetEndpoint, init),
    ])
      .then(([users, resets]) => {
        if (controller.signal.aborted) return;
        setAccounts(users);
        setRequests(resets);
        setLoadState("ready");
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoadState("error");
          setMessage(messageOf(error));
        }
      });
    return () => controller.abort();
  }, [version]);

  function refresh() {
    setLoadState("loading");
    setVersion((current) => current + 1);
  }

  function updateRow(
    id: string,
    changes: Partial<Pick<Account, "role" | "school">>,
  ) {
    setAccounts((rows) =>
      rows.map((row) => (row.id === id ? { ...row, ...changes } : row)),
    );
  }

  async function review(
    account: Account,
    status: "approved" | "rejected" | "suspended",
  ) {
    if (
      status === "suspended" &&
      !window.confirm(
        `Permanently remove the account for ${account.username} and end all of its sessions?`,
      )
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      const result = await api<{ removed?: boolean }>(
        "/api/access",
        write("POST", {
          id: account.id,
          status,
          role: account.role,
          ...(account.role === "admin"
            ? { school: account.school || "international" }
            : {}),
        }),
      );
      setMessage(
        result.removed
          ? "Account permanently removed."
          : "Account access updated.",
      );
      refresh();
    } catch (error) {
      setMessage(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  async function resolveReset(request: ResetRequest, password?: string) {
    setBusy(true);
    setPasswordError("");
    setMessage("");
    try {
      await api(
        resetEndpoint,
        write("PATCH", {
          id: request.id,
          ...(password === undefined
            ? { decision: "reject" }
            : { decision: "approve", password, verified: true }),
        }),
      );
      setSelected(null);
      setMessage(
        password === undefined
          ? "Password reset request rejected."
          : "Password changed and previous sessions ended.",
      );
      refresh();
    } catch (error) {
      if (password !== undefined) setPasswordError(messageOf(error));
      else setMessage(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || busy) return;
    const values = new FormData(event.currentTarget);
    const password = String(values.get("password"));
    if (password !== values.get("confirmPassword")) {
      setPasswordError("The passwords must match.");
      return;
    }
    if (values.get("verified") !== "on") return;
    await resolveReset(selected, password);
  }

  const waitlist = accounts.filter((account) => account.status === "pending");
  const visibleAccounts =
    tab === "waitlist"
      ? waitlist
      : accounts.filter((account) => account.status !== "pending");
  const categories = [
    ["users", "Users", accounts.length - waitlist.length],
    ["waitlist", "Waitlist", waitlist.length],
    ["password-resets", "Password resets", requests.length],
  ] as const;
  const heading =
    tab === "waitlist"
      ? "Admin waitlist"
      : tab === "password-resets"
        ? "Password reset requests"
        : "Users";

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
          onClick={() =>
            void signOut().catch((error) => setMessage(messageOf(error)))
          }
        >
          Sign out
        </button>
      </header>
      <div className="school-portals">
        {(Object.keys(schoolNames) as School[]).map((school) => (
          <a key={school} href={links[school]} className="panel">
            <h2>{schoolNames[school]}</h2>
            <p>Open school administration →</p>
          </a>
        ))}
      </div>
      <nav
        className="actions superadmin-navigation"
        aria-label="Super Admin categories"
      >
        {categories.map(([id, label, count]) => (
          <button
            key={id}
            className="secondary"
            type="button"
            disabled={busy}
            aria-pressed={tab === id}
            onClick={() => {
              setTab(id);
              setSelected(null);
              setPasswordError("");
            }}
          >
            {label}
            {loadState === "ready" ? ` (${count})` : ""}
          </button>
        ))}
      </nav>
      <section className="panel" aria-labelledby="superadmin-category-heading">
        <div className="panel-title">
          <h2 id="superadmin-category-heading">{heading}</h2>
          <button
            className="secondary"
            disabled={loadState === "loading" || busy}
            onClick={refresh}
          >
            Refresh
          </button>
        </div>
        <p role="status">
          {loadState === "loading" ? "Loading records…" : message}
        </p>
        {loadState === "ready" &&
          (tab === "password-resets" ? (
            requests.length ? (
              <div
                className="table-scroll"
                tabIndex={0}
                role="region"
                aria-label="Password reset requests"
              >
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Username</th>
                      <th scope="col">Access</th>
                      <th scope="col">Requested</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((request) => (
                      <tr key={request.id}>
                        <td>{request.username}</td>
                        <td>
                          {request.status === "pending"
                            ? "On the waitlist"
                            : request.role === "superadmin"
                            ? "Super Admin"
                            : request.school
                              ? schoolNames[request.school]
                              : "School Admin"}
                        </td>
                        <td>{dateFormat.format(request.requestedAt)}</td>
                        <td>
                          <div className="actions">
                            <button
                              disabled={
                                busy || request.username === user.username
                              }
                              onClick={() => {
                                setSelected(request);
                                setPasswordError("");
                              }}
                            >
                              Approve and change password
                            </button>
                            <button
                              className="secondary"
                              disabled={busy}
                              onClick={() => void resolveReset(request)}
                            >
                              Reject request
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty">No password reset requests.</p>
            )
          ) : visibleAccounts.length ? (
            <div
              className="table-scroll"
              tabIndex={0}
              role="region"
              aria-label="Accounts"
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">Username</th>
                    <th scope="col">Status</th>
                    <th scope="col">Role</th>
                    <th scope="col">School</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleAccounts.map((account) => (
                    <tr key={account.id}>
                      <td>{account.username}</td>
                      <td>
                        <span className="badge">{account.status}</span>
                      </td>
                      <td>
                        <select
                          aria-label={`Role for ${account.username}`}
                          value={account.role}
                          disabled={busy}
                          onChange={(event) =>
                            updateRow(account.id, {
                              role: event.target.value as Account["role"],
                            })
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
                            disabled={busy}
                            onChange={(event) =>
                              updateRow(account.id, {
                                school: event.target.value as School,
                              })
                            }
                          >
                            <option value="international">
                              SRA International
                            </option>
                            <option value="littlebuds">SRA Little Buds</option>
                          </select>
                        )}
                      </td>
                      <td>
                        <div className="actions">
                          {account.status !== "suspended" && (
                            <button
                              disabled={busy}
                              onClick={() => void review(account, "approved")}
                            >
                              {account.status === "approved"
                                ? "Save role"
                                : "Approve"}
                            </button>
                          )}
                          <button
                            className="secondary"
                            disabled={busy}
                            onClick={() =>
                              void review(
                                account,
                                tab === "waitlist" ? "rejected" : "suspended",
                              )
                            }
                          >
                            {tab === "waitlist"
                              ? "Reject"
                              : account.status === "suspended"
                                ? "Remove permanently"
                                : "Suspend and remove"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty">
              {tab === "waitlist"
                ? "No accounts are waiting for approval."
                : "No users to display."}
            </p>
          ))}
      </section>
      {tab === "password-resets" && selected && (
        <section
          className="panel"
          key={selected.id}
          aria-labelledby="change-password-heading"
        >
          <div className="panel-title">
            <h2 id="change-password-heading">
              Change password for {selected.username}
            </h2>
            <button
              className="secondary"
              disabled={busy}
              onClick={() => setSelected(null)}
            >
              Cancel
            </button>
          </div>
          <p>
            Verify the requester using a contact method you already trust. Share
            the new password securely with that person.
          </p>
          <form method="post" onSubmit={changePassword}>
            <div className="form-grid">
              <label>
                New password
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                />
              </label>
              <label>
                Confirm new password
                <input
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                />
              </label>
            </div>
            <label className="enquiries-consent">
              <input name="verified" type="checkbox" required />I verified the
              requester’s identity.
            </label>
            {passwordError && (
              <p role="alert" className="enquiries-error">
                {passwordError}
              </p>
            )}
            <button disabled={busy}>
              {busy ? "Saving…" : "Approve reset and save password"}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
