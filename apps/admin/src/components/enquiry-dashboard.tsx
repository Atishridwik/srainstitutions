"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Inbox,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  UsersRound,
  X,
} from "lucide-react";
import {
  childAgeGroups,
  internationalGrades,
  littleBudsGrades,
} from "@sra/platform/validation";
import { api, messageOf, signOut, write } from "./school-admin-api";
import "./enquiry-dashboard.css";

type School = "international" | "littlebuds";
type Count = { label: string; count: number };
type Lead = {
  id: string;
  parentName: string;
  mobile: string;
  classRequested: number | string;
  residentialArea?: string;
  ageGroup?: string;
  status: string;
  source: string;
  createdAt: string;
  questions?: string;
};
type Report = {
  rows: Lead[];
  total: number;
  breakdown: Record<string, Count[]>;
  filters: Record<
    "areas" | "ages" | "grades" | "sources" | "campaigns",
    Count[]
  >;
  summary?: { total: number; new: number; localities: number };
  searchTopics?: Count[];
};
type Filter =
  | "search"
  | "class"
  | "area"
  | "status"
  | "source"
  | "age"
  | "campaign"
  | "from"
  | "to";
type Filters = Partial<Record<Filter, string>>;
type Editor =
  { kind: "create"; idempotencyKey: string } | { kind: "edit"; lead: Lead };
const pageSize = 10;
const statuses = [
  "New",
  "Contacted",
  "Admission in Progress",
  "Admitted",
  "Closed",
  "Invalid / Duplicate",
];
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});
const numberFormat = new Intl.NumberFormat("en-IN");
const formatGrade = (grade: string | number) =>
  /^\d+$/.test(String(grade)) ? `Class ${grade}` : String(grade);
const formatDate = (date: string) =>
  Number.isFinite(Date.parse(date)) ? dateFormat.format(new Date(date)) : "—";

function Breakdown({
  title,
  rows,
  active,
  onSelect,
  pendingText,
}: {
  title: string;
  rows: Count[];
  active?: string;
  onSelect: (label: string) => void;
  pendingText?: string;
}) {
  const maximum = Math.max(1, ...rows.map(({ count }) => count));
  return (
    <section className="panel enquiries-breakdown">
      <h2>{title}</h2>
      {pendingText ? (
        <p className="enquiries-muted">{pendingText}</p>
      ) : rows.length ? (
        <ul>
          {rows.map(({ label, count }) => (
            <li key={label}>
              <button
                type="button"
                aria-pressed={active === label}
                onClick={() => onSelect(active === label ? "" : label)}
              >
                <span>{label}</span>
                <meter
                  min={0}
                  max={maximum}
                  value={count}
                  aria-label={`${label} enquiries`}
                />
                <strong>{numberFormat.format(count)}</strong>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="enquiries-muted">No matching enquiries.</p>
      )}
    </section>
  );
}

function EnquiryDialog({
  editor,
  school,
  onClose,
  onSave,
}: {
  editor: Editor;
  school: School;
  onClose: () => void;
  onSave: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const international = school === "international";
  const gradeLabel = international ? "Class" : "Programme";
  const lead = editor.kind === "edit" ? editor.lead : null;
  const availableStatuses =
    lead && !statuses.includes(lead.status)
      ? [lead.status, ...statuses]
      : statuses;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      if (editor.kind === "create") {
        const { grade, consent, ...details } = fields;
        await api(
          "/api/manage/enquiries",
          write("POST", {
            ...details,
            ...(international
              ? { classRequested: Number(grade) }
              : { program: grade }),
            consent: consent === "on",
            startedAt: Date.now() - 2000,
            idempotencyKey: editor.idempotencyKey,
            attribution: {},
          }),
        );
      } else {
        const { note, ...changes } = fields;
        await api(
          `/api/manage/enquiries/${encodeURIComponent(editor.lead.id)}`,
          write("PATCH", { ...changes, ...(note ? { note } : {}) }),
        );
      }
      onSave();
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="enquiries-dialog"
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="enquiries-dialog-heading">
        <h2 id={headingId}>{lead ? lead.parentName : "New enquiry"}</h2>
        <button
          type="button"
          className="secondary enquiries-icon-button"
          disabled={busy}
          onClick={onClose}
          aria-label="Close enquiry form"
        >
          <X size={18} />
        </button>
      </div>
      {lead && (
        <div className="enquiries-lead-details">
          <p>
            <strong>{formatGrade(lead.classRequested)}</strong> · {lead.source}{" "}
            · {formatDate(lead.createdAt)}
          </p>
          <p>
            <a href={`tel:${lead.mobile}`}>{lead.mobile}</a>
          </p>
          <p className="enquiries-reference">Reference {lead.id}</p>
          {lead.questions && <p>{lead.questions}</p>}
        </div>
      )}
      <form onSubmit={submit}>
        <div className="enquiries-edit-fields">
          {lead ? (
            <label>
              Status
              <select name="status" defaultValue={lead.status}>
                {availableStatuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
          ) : (
            <>
              <label>
                Parent or guardian
                <input
                  name="parentName"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                />
              </label>
              <label>
                Mobile number
                <input
                  name="mobile"
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={18}
                />
              </label>
              <label>
                {gradeLabel}
                <select name="grade" required defaultValue="">
                  <option value="">Choose {gradeLabel.toLowerCase()}</option>
                  {(international ? internationalGrades : littleBudsGrades).map(
                    (grade) => (
                      <option key={grade} value={grade}>
                        {formatGrade(grade)}
                      </option>
                    ),
                  )}
                </select>
              </label>
            </>
          )}
          <label>
            Locality
            <input
              name="residentialArea"
              maxLength={150}
              defaultValue={lead?.residentialArea}
            />
          </label>
          <label>
            Child’s age group
            <select name="ageGroup" defaultValue={lead?.ageGroup || ""}>
              <option value="">Not shared</option>
              {Array.from(
                new Set([
                  ...childAgeGroups,
                  ...(lead?.ageGroup ? [lead.ageGroup] : []),
                ]),
              ).map((age) => (
                <option key={age}>{age}</option>
              ))}
            </select>
          </label>
        </div>
        {lead ? (
          <label>
            Internal note
            <textarea name="note" rows={3} maxLength={1500} />
          </label>
        ) : (
          <>
            <label>
              Questions
              <textarea name="questions" rows={3} maxLength={1500} />
            </label>
            <label className="enquiries-consent">
              <input name="consent" type="checkbox" required />
              Parent or guardian agreed to be contacted about this enquiry
            </label>
          </>
        )}
        {error && (
          <p className="enquiries-error" role="alert">
            {error}
          </p>
        )}
        <div className="enquiries-actions">
          <button disabled={busy}>
            {busy ? "Saving…" : lead ? "Save changes" : "Save enquiry"}
          </button>
          <button
            type="button"
            className="secondary"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default function EnquiryDashboard({
  school,
  username,
  superAdmin,
  superAdminUrl,
}: {
  school: School;
  username: string;
  superAdmin: boolean;
  superAdminUrl: string;
}) {
  const international = school === "international";
  const grades = international ? internationalGrades : littleBudsGrades;
  const gradeLabel = international ? "Class" : "Programme";
  const schoolName = international
    ? "SRA International School"
    : "SRA Little Buds Academy";
  const [filters, setFilters] = useState<Filters>({});
  const [page, setPage] = useState(1);
  const [report, setReport] = useState<Report | null>(null);
  const [lastResponse, setLastResponse] = useState({
    requestKey: "",
    error: "",
  });
  const [revision, setRevision] = useState(0);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [notice, setNotice] = useState("");
  const query = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value),
  ).toString();
  const requestKey = `${page}:${revision}:${query}`;
  const loading = lastResponse.requestKey !== requestKey;
  const failed = !loading && lastResponse.error;
  const breakdownMessage = loading
    ? "Loading results…"
    : failed
      ? "Results unavailable."
      : undefined;
  const current = loading || failed ? null : report;
  const summary = report?.summary;
  const filterStatuses = [
    ...new Set([
      ...statuses,
      ...(report?.breakdown.Status || []).map((row) => row.label),
      ...(filters.status ? [filters.status] : []),
    ]),
  ];

  useEffect(() => {
    const controller = new AbortController();
    const debounce = window.setTimeout(async () => {
      try {
        const response = await api<Report>(
          `/api/manage/enquiries?page=${page}&pageSize=${pageSize}&${query}`,
          { signal: controller.signal },
        );
        if (controller.signal.aborted) return;
        setReport(response);
        setLastResponse({ requestKey, error: "" });
      } catch (error) {
        if (!controller.signal.aborted)
          setLastResponse({ requestKey, error: messageOf(error) });
      }
    }, 180);
    return () => {
      window.clearTimeout(debounce);
      controller.abort();
    };
  }, [query, page, requestKey]);

  function filter(field: Filter, value: string) {
    setFilters((previous) => ({ ...previous, [field]: value }));
    setPage(1);
  }

  function refresh() {
    setRevision((previous) => previous + 1);
  }

  function countRows(dimension: string) {
    return current?.breakdown[dimension] || [];
  }

  const gradeCounts = new Map(
    countRows("Grade").map(({ label, count }) => [label, count]),
  );
  const gradeRows = current
    ? grades.map((grade) => ({
        label: formatGrade(grade),
        count: gradeCounts.get(String(grade)) || 0,
      }))
    : [];
  const localityRows = countRows("Locality").slice(0, 6);
  const activeGrades = report?.filters.grades.filter(({ label }) =>
    grades.some((grade) => String(grade) === label),
  ).length;
  const metrics = [
    {
      label: "Total enquiries",
      value: summary?.total,
      icon: UsersRound,
      colour: "blue",
    },
    {
      label: "New enquiries",
      value: summary?.new,
      icon: Inbox,
      colour: "cyan",
    },
    {
      label: `${international ? "Classes" : "Programmes"} with enquiries`,
      value: activeGrades,
      icon: BookOpen,
      colour: "green",
    },
    {
      label: "Localities represented",
      value: summary?.localities,
      icon: MapPin,
      colour: "amber",
    },
  ];
  const exportSuffix = query ? `&${query}` : "";
  const steps = [
    ["", "All enquiries"],
    ["New", "New"],
    ["Contacted", "Contacted"],
    ["Admitted", "Admitted"],
  ] as const;
  const from = current?.rows.length ? (page - 1) * pageSize + 1 : 0;
  const to = current?.rows.length ? from + current.rows.length - 1 : 0;

  return (
    <div className="enquiries-workspace">
      <header className="enquiries-topbar">
        <div className="enquiries-topbar-inner">
          <strong className="enquiries-school-name">{schoolName}</strong>
          <nav aria-label="School admin navigation" className="enquiries-nav">
            <Link href="/enquiries" prefetch={false} aria-current="page">
              Enquiries
            </Link>
            <Link href="/website" prefetch={false}>
              Website Customisations
            </Link>
          </nav>
          <div className="enquiries-account">
            <span>{username}</span>
            {superAdmin && <a href={superAdminUrl}>Super Admin</a>}
            <button
              className="secondary"
              onClick={() =>
                void signOut().catch((error) => setNotice(messageOf(error)))
              }
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="enquiries-content">
        <div className="enquiries-heading">
          <div>
            <h1>Admissions overview</h1>
            <p>
              Review enquiries by {gradeLabel.toLowerCase()}, locality and
              source.
            </p>
          </div>
          <div className="enquiries-actions">
            <a
              className="secondary"
              href={`/api/manage/enquiries/export?detail=1${exportSuffix}`}
            >
              <ArrowDownToLine size={16} aria-hidden="true" /> Export leads
            </a>
            <button
              onClick={() =>
                setEditor({
                  kind: "create",
                  idempotencyKey: crypto.randomUUID(),
                })
              }
            >
              <Plus size={16} aria-hidden="true" /> New enquiry
            </button>
          </div>
        </div>
        {notice && (
          <p className="enquiries-notice" role="status">
            {notice}
          </p>
        )}
        <div className="metrics enquiries-metrics">
          {metrics.map(({ label, value, icon: Icon, colour }) => (
            <article key={label}>
              <div className="enquiries-metric-label">
                <span>{label}</span>
                <Icon
                  size={22}
                  aria-hidden="true"
                  className={`enquiries-metric-icon ${colour}`}
                />
              </div>
              <strong>
                {value === undefined ? "—" : numberFormat.format(value)}
              </strong>
            </article>
          ))}
        </div>
        <div className="enquiries-grid">
          <section
            className="panel enquiries-table-panel"
            aria-labelledby="enquiries-list-heading"
            aria-busy={loading}
          >
            <div className="enquiries-panel-heading">
              <div>
                <h2 id="enquiries-list-heading">Recent admission enquiries</h2>
                <p>Find and update individual enquiries.</p>
              </div>
              <a
                href={`/api/manage/enquiries/export?aggregate=1${exportSuffix}`}
              >
                Export analysis
              </a>
            </div>
            <div
              className="enquiries-statuses"
              role="group"
              aria-label="Quick status filters"
            >
              {steps.map(([status, title]) => (
                <button
                  key={title}
                  type="button"
                  aria-pressed={(filters.status || "") === status}
                  onClick={() => filter("status", status)}
                >
                  {title}
                  {status === "" && summary
                    ? ` (${numberFormat.format(summary.total)})`
                    : status === "New" && summary
                      ? ` (${numberFormat.format(summary.new)})`
                      : ""}
                </button>
              ))}
            </div>
            <div className="enquiries-filter-area">
              <div className="enquiries-filters">
                <label className="enquiries-search">
                  Search enquiries
                  <span>
                    <Search size={16} aria-hidden="true" />
                    <input
                      type="search"
                      placeholder="Name, phone or reference"
                      value={filters.search || ""}
                      onChange={(event) => filter("search", event.target.value)}
                    />
                  </span>
                </label>
                <label>
                  {gradeLabel}
                  <select
                    value={filters.class || ""}
                    onChange={(event) => filter("class", event.target.value)}
                  >
                    <option value="">
                      {international ? "All classes" : "All programmes"}
                    </option>
                    {grades.map((grade) => (
                      <option key={grade} value={String(grade)}>
                        {formatGrade(grade)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Locality
                  <select
                    value={filters.area || ""}
                    onChange={(event) => filter("area", event.target.value)}
                  >
                    <option value="">All localities</option>
                    {report?.filters.areas.map(({ label }) => (
                      <option key={label}>{label}</option>
                    ))}
                  </select>
                </label>
              </div>
              <details className="enquiries-extra-filters">
                <summary>
                  <SlidersHorizontal size={14} aria-hidden="true" /> More
                  filters
                </summary>
                <div className="enquiries-filters">
                  {(
                    [
                      ["status", "Status", filterStatuses],
                      [
                        "source",
                        "Source",
                        report?.filters.sources.map((row) => row.label) || [],
                      ],
                      [
                        "age",
                        "Age group",
                        report?.filters.ages.map((row) => row.label) || [],
                      ],
                      [
                        "campaign",
                        "Campaign",
                        report?.filters.campaigns.map((row) => row.label) || [],
                      ],
                    ] as const
                  ).map(([name, label, choices]) => (
                    <label key={name}>
                      {label}
                      <select
                        value={filters[name] || ""}
                        onChange={(event) => filter(name, event.target.value)}
                      >
                        <option value="">All</option>
                        {choices.map((choice) => (
                          <option key={choice}>{choice}</option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <label>
                    From
                    <input
                      type="date"
                      value={filters.from || ""}
                      onChange={(event) => filter("from", event.target.value)}
                    />
                  </label>
                  <label>
                    To
                    <input
                      type="date"
                      value={filters.to || ""}
                      onChange={(event) => filter("to", event.target.value)}
                    />
                  </label>
                </div>
              </details>
              {query && (
                <button
                  type="button"
                  className="enquiries-clear"
                  onClick={() => {
                    setFilters({});
                    setPage(1);
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
            {loading && (
              <p className="empty" role="status">
                Loading enquiries…
              </p>
            )}
            {failed && (
              <p className="empty" role="alert">
                {lastResponse.error}{" "}
                <button className="secondary" onClick={refresh}>
                  Retry
                </button>
              </p>
            )}
            {current && (
              <div
                className="table-scroll enquiries-table-scroll"
                role="region"
                aria-label="Enquiry results"
                tabIndex={0}
              >
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Parent / Reference</th>
                      <th scope="col">{gradeLabel}</th>
                      <th scope="col" className="enquiries-wide-col">
                        Locality
                      </th>
                      <th scope="col" className="enquiries-wide-col">
                        Source
                      </th>
                      <th scope="col">Status</th>
                      <th scope="col" className="enquiries-wide-col">
                        Received
                      </th>
                      <th scope="col">
                        <span className="enquiries-visually-hidden">
                          Actions
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {current.rows.map((lead) => (
                      <tr key={lead.id}>
                        <td>
                          <strong>{lead.parentName}</strong>
                          <small title={lead.id}>{lead.id.slice(0, 8)}</small>
                        </td>
                        <td>{formatGrade(lead.classRequested)}</td>
                        <td className="enquiries-wide-col">
                          {lead.residentialArea || "—"}
                        </td>
                        <td className="enquiries-wide-col">{lead.source}</td>
                        <td>
                          <span className="badge" data-status={lead.status}>
                            {lead.status}
                          </span>
                        </td>
                        <td className="enquiries-wide-col">
                          {formatDate(lead.createdAt)}
                        </td>
                        <td>
                          <button
                            className="secondary"
                            aria-label={`Open enquiry for ${lead.parentName}`}
                            onClick={() => setEditor({ kind: "edit", lead })}
                          >
                            Open
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!current.rows.length && (
                  <p className="empty">
                    {query
                      ? "No enquiries match these filters."
                      : "No admission enquiries yet."}
                  </p>
                )}
              </div>
            )}
            <div className="enquiries-pagination">
              <span>
                {current
                  ? `${from}–${to} of ${numberFormat.format(current.total)} enquiries`
                  : "Enquiry results"}
              </span>
              <button
                type="button"
                className="secondary enquiries-icon-button"
                disabled={page === 1 || loading}
                onClick={() => setPage(page - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              <span aria-current="page">{page}</span>
              <button
                type="button"
                className="secondary enquiries-icon-button"
                disabled={!current || page * pageSize >= current.total}
                onClick={() => setPage(page + 1)}
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </section>
          <aside className="enquiries-insights" aria-label="Enquiry breakdowns">
            <Breakdown
              title={`Enquiries by ${gradeLabel.toLowerCase()}`}
              rows={gradeRows}
              active={filters.class ? formatGrade(filters.class) : undefined}
              onSelect={(label) =>
                filter("class", label.replace(/^Class /, ""))
              }
              pendingText={breakdownMessage}
            />
            <Breakdown
              title="Enquiries by locality"
              rows={localityRows}
              active={filters.area}
              onSelect={(label) => filter("area", label)}
              pendingText={breakdownMessage}
            />
            {report?.searchTopics && (
              <details className="panel enquiries-search-topics">
                <summary>
                  <h2>Search content priorities</h2>
                </summary>
                {report.searchTopics.length ? (
                  <ul>
                    {report.searchTopics.map(({ label, count }) => (
                      <li key={label}>
                        {label} · {count} enquiries in the last 90 days
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>
                    Priorities appear once a {gradeLabel.toLowerCase()} has five
                    eligible enquiries in the last 90 days.
                  </p>
                )}
                <a
                  href={
                    international
                      ? "https://srainternational.srainstitutions.in/academics"
                      : "https://sralittlebuds.srainstitutions.in/programmes"
                  }
                >
                  View this school’s published learning guide
                </a>
              </details>
            )}
          </aside>
        </div>
      </main>
      {editor && (
        <EnquiryDialog
          editor={editor}
          school={school}
          onClose={() => setEditor(null)}
          onSave={() => {
            setNotice(
              editor.kind === "create" ? "Enquiry saved." : "Enquiry updated.",
            );
            setEditor(null);
            setPage(1);
            refresh();
          }}
        />
      )}
    </div>
  );
}
