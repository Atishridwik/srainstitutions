"use client";
import { useEffect, useState } from "react";
import { statuses } from "@sra/platform/validation";
import LittleBudsMedia from "./littlebuds-media";
type Lead = {
  id: string;
  parentName: string;
  mobile: string;
  classRequested: string;
  residentialArea: string;
  questions: string;
  status: string;
  createdAt: string;
};
export default function LittleBudsAdmin({
  username,
  superAdmin,
}: {
  username: string;
  superAdmin: boolean;
}) {
  const [rows, setRows] = useState<Lead[]>([]),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState(""),
    [page, setPage] = useState(1),
    [total, setTotal] = useState(0),
    [version, setVersion] = useState(0),
    [message, setMessage] = useState(""),
    [selected, setSelected] = useState<Lead | null>(null),
    [notes, setNotes] = useState<{ body: string; createdAt: string }[]>([]),
    [note, setNote] = useState("");
  const query = new URLSearchParams({
    search,
    status,
    page: String(page),
  }).toString();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/manage/enquiries?" + query, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setRows(data.rows);
        setTotal(data.total);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setMessage(error.message);
      });
    return () => controller.abort();
  }, [query, version]);
  async function detail(lead: Lead) {
    setSelected(lead);
    const response = await fetch("/api/manage/enquiries/" + lead.id);
    const data = await response.json();
    if (response.ok) setNotes(data.notes);
    else setMessage(data.error);
  }
  async function update(id: string, input: unknown) {
    const response = await fetch("/api/manage/enquiries/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error);
      return;
    }
    setMessage("Changes saved.");
    setVersion((v) => v + 1);
    if (selected) {
      await detail(selected);
      setNote("");
    }
  }
  return (
    <main className="super-dashboard">
      <header className="panel-title">
        <div>
          <p className="eyebrow">SRA Little Buds Academy</p>
          <h1>School administration</h1>
          <p>Signed in as {username}</p>
        </div>
        <div className="actions">
          {superAdmin && (
            <a
              className="secondary"
              href="https://superadmin.srainstitutions.in"
            >
              Super Admin
            </a>
          )}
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
        </div>
      </header>
      <section className="panel">
        <div className="panel-title">
          <h2>Admission enquiries · {total}</h2>
          <a
            className="secondary"
            href={"/api/manage/enquiries/export?" + query}
          >
            Export current page
          </a>
        </div>
        <div className="filters">
          <label>
            Search enquiries
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Parent, mobile or reference"
            />
          </label>
          <label>
            Status
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <p role="status">{message}</p>
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Little Buds enquiries"
        >
          <table>
            <thead>
              <tr>
                <th>Parent</th>
                <th>Mobile</th>
                <th>Programme</th>
                <th>Area</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    {row.parentName}
                    <small>
                      {new Date(row.createdAt).toLocaleDateString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}
                    </small>
                  </td>
                  <td>{row.mobile}</td>
                  <td>{row.classRequested}</td>
                  <td>{row.residentialArea}</td>
                  <td>
                    <select
                      aria-label={`Status for ${row.parentName}`}
                      value={row.status}
                      onChange={(e) =>
                        update(row.id, { status: e.target.value })
                      }
                    >
                      {statuses.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button className="secondary" onClick={() => detail(row)}>
                      View enquiry
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && <p className="empty">No matching enquiries.</p>}
        <div className="actions">
          <button
            className="secondary"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span>Page {page}</span>
          <button
            className="secondary"
            disabled={page * 25 >= total}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </section>
      {selected && (
        <section className="panel">
          <div className="panel-title">
            <h2>{selected.parentName}</h2>
            <button className="secondary" onClick={() => setSelected(null)}>
              Close details
            </button>
          </div>
          <p>{selected.questions || "No additional questions."}</p>
          <p>Reference: {selected.id}</p>
          <h3>Internal notes</h3>
          {notes.map((n, i) => (
            <p className="note" key={i}>
              {n.body}
            </p>
          ))}
          <form
            method="post"
            onSubmit={(event) => {
              event.preventDefault();
              void update(selected.id, { note });
            }}
          >
            <label>
              Add a note
              <textarea
                value={note}
                required
                maxLength={1500}
                onChange={(event) => setNote(event.target.value)}
              />
            </label>
            <button>Save note</button>
          </form>
        </section>
      )}
      <LittleBudsMedia />
      <p>
        Account approvals and school assignments are managed in the Super Admin
        portal.
      </p>
    </main>
  );
}
