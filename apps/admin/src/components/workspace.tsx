"use client";
import Link from "next/link";
import Mfa from "./mfa";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  LayoutDashboard,
  Inbox,
  Phone,
  Calendar,
  BookOpen,
  Globe,
  Image,
  Activity,
  Megaphone,
  HelpCircle,
  ChartNoAxesColumn,
  Users,
  Settings,
  Shield,
  User,
  Menu,
  X,
  Search,
  Plus,
  LogOut,
} from "lucide-react";
import { can, roles, statuses, type Role } from "@sra/platform/validation";
import {
  sections,
  schedule,
  sectionIds,
  type Section,
} from "@sra/platform/content";
type Json = Record<string, unknown>;
type Person = { id: string; name: string; email: string; role: Role };
const navigation = [
  ["overview", "Overview", LayoutDashboard],
  ["enquiries", "Admission enquiries", Inbox],
  ["follow-ups", "Follow-ups", Phone],
  ["campus-visits", "Visits & consultations", Calendar],
  ["classes", "Class management", BookOpen],
  ["website", "Website pages", Globe],
  ["academics", "Academic content", BookOpen],
  ["campus-gallery", "Campus & gallery", Image],
  ["activities", "Activities", Activity],
  ["school-day", "School-day schedule", Calendar],
  ["announcements", "Announcements", Megaphone],
  ["faqs", "FAQs", HelpCircle],
  ["marketing", "Marketing analytics", ChartNoAxesColumn],
  ["staff", "Staff access", Users],
  ["settings", "Settings", Settings],
  ["audit-logs", "Audit logs", Shield],
  ["account", "My account", User],
] as const;
const template = (module: string, user: Person): Json => {
  if (module === "enquiries")
    return {
      parentName: "",
      mobile: "",
      childName: "",
      classRequested: 1,
      currentSchool: "",
      residentialArea: "",
      questions: "",
      consent: false,
    };
  if (["follow-ups", "campus-visits"].includes(module))
    return {
      title: "",
      enquiryId: "",
      assignedTo: user.id,
      dueAt: "",
      priority: "Normal",
      status: "Requested",
      notes: "",
      ...(module === "campus-visits"
        ? { kind: "Campus visit", durationMinutes: 30 }
        : {}),
    };
  if (module === "classes")
    return {
      name: "Class 1",
      grade: 1,
      academicYear: "2027–28",
      enabled: true,
      capacity: null,
      description: "",
    };
  if (module === "faqs")
    return {
      question: "",
      answer: "",
      category: "Admissions",
      order: 0,
      published: false,
    };
  if (module === "staff")
    return {
      name: "",
      email: "",
      password: "",
      role: "Read-only Viewer",
      active: true,
    };
  return {
    title: "",
    description: "",
    category: "",
    image: "",
    alt: "",
    published: false,
    order: 0,
  };
};
const labels: Record<string, string> = {
  parentName: "Parent name",
  mobile: "Mobile number",
  childName: "Child name (optional)",
  classRequested: "Requested class",
  currentSchool: "Current school (optional)",
  residentialArea: "Residential area (optional)",
  enquiryId: "Enquiry ID",
  assignedTo: "Assigned staff ID",
  dueAt: "Date and time (your local timezone)",
  academicYear: "Academic year",
  buttonHref: "Button destination",
  buttonLabel: "Button label",
  alt: "Image alternative text",
  contactVerified: "I have verified these contact details",
  mapUrl: "Verified Google Maps URL",
  lunchPolicy: "Compulsory paid lunch policy",
  schoolHours: "School hours (calculated from arrival and dismissal)",
  password: "Initial password (at least 12 characters)",
};
const options: Record<string, string[]> = {
  role: [...roles],
  status: [...statuses],
  priority: ["Normal", "High", "Urgent"],
  kind: ["Campus visit", "Consultation"],
};
function Field({
  name,
  value,
  onChange,
  module,
}: {
  name: string;
  value: unknown;
  onChange: (v: unknown) => void;
  module: string;
}) {
  if (name === "id") return null;
  if (Array.isArray(value))
    return (
      <fieldset className="wide">
        <legend>{labels[name] || name}</legend>
        {value.map((item, index) => (
          <div className="array-item" key={index}>
            {item !== null && typeof item === "object" ? (
              Object.entries(item).map(([key, entry]) => (
                <Field
                  key={key}
                  name={key}
                  value={entry}
                  module={module}
                  onChange={(next) =>
                    onChange(
                      value.map((v, i) =>
                        i === index ? { ...v, [key]: next } : v,
                      ),
                    )
                  }
                />
              ))
            ) : (
              <input
                aria-label={`${name} ${index + 1}`}
                value={String(item)}
                onChange={(e) =>
                  onChange(
                    value.map((v, i) =>
                      i === index
                        ? typeof item === "number"
                          ? Number(e.target.value)
                          : e.target.value
                        : v,
                    ),
                  )
                }
              />
            )}
            <button
              type="button"
              className="secondary"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
            >
              Remove row {index + 1}
            </button>
          </div>
        ))}
        <button
          type="button"
          className="secondary"
          onClick={() =>
            onChange([
              ...value,
              name === "schedule"
                ? {
                    title: "New activity",
                    time: "",
                    start: "14:00",
                    image: "learning",
                  }
                : name === "items" || name === "features"
                  ? {
                      title: "New item",
                      subtitle: "",
                      description: "",
                      image: "",
                    }
                  : name === "availableClasses"
                    ? 8
                    : "",
            ])
          }
        >
          Add row
        </button>
      </fieldset>
    );
  const choices =
    name === "status" && ["follow-ups", "campus-visits"].includes(module)
      ? ["Requested", "Scheduled", "Completed", "Cancelled"]
      : name === "category" && module === "faqs"
        ? ["Admissions", "Academics", "Campus & services"]
        : options[name];
  return (
    <label
      className={
        [
          "body",
          "description",
          "answer",
          "questions",
          "notes",
          "lunchPolicy",
          "address",
        ].includes(name)
          ? "wide"
          : ""
      }
    >
      {labels[name] || name.replace(/([A-Z])/g, " $1")}
      {typeof value === "boolean" ? (
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
        />
      ) : choices ? (
        <select
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
        >
          {choices.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      ) : Array.isArray(value) ? (
        <textarea
          value={JSON.stringify(value, null, 2)}
          onChange={(e) => {
            try {
              onChange(JSON.parse(e.target.value));
            } catch {
              /* Keep previous valid list. */
            }
          }}
        />
      ) : [
          "body",
          "description",
          "answer",
          "questions",
          "notes",
          "lunchPolicy",
        ].includes(name) ? (
        <textarea
          rows={4}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          type={
            name === "password"
              ? "password"
              : name === "email"
                ? "email"
                : name === "dueAt"
                  ? "datetime-local"
                  : typeof value === "number" || name === "capacity"
                    ? "number"
                    : "text"
          }
          value={
            name === "dueAt" && value
              ? new Date(String(value))
                  .toLocaleString("sv-SE")
                  .slice(0, 16)
                  .replace(" ", "T")
              : String(value ?? "")
          }
          readOnly={name === "schoolHours"}
          autoComplete={name === "password" ? "new-password" : undefined}
          onChange={(e) =>
            onChange(
              name === "dueAt"
                ? e.target.value
                  ? new Date(e.target.value).toISOString()
                  : ""
                : typeof value === "number" || name === "capacity"
                  ? e.target.value === ""
                    ? null
                    : Number(e.target.value)
                  : e.target.value,
            )
          }
        />
      )}
    </label>
  );
}
export default function Workspace({
  module,
  id,
  user,
  demo,
  centralAccess=false,
  superAdminUrl="https://superadmin.srainstitutions.in",
}: {
  module: string;
  id?: string;
  user: Person;
  demo: boolean;
  centralAccess?: boolean;
  superAdminUrl?: string;
}) {
  const [data, setData] = useState<Json>({}),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [menu, setMenu] = useState(false),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState(""),
    [grade, setGrade] = useState(""),
    [source, setSource] = useState(""),
    [assignee, setAssignee] = useState(""),
    [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [sort, setSort] = useState("newest"),
    [page, setPage] = useState(1),
    [version, setVersion] = useState(0),
    [editor, setEditor] = useState<Json | null>(null),
    [editingId, setEditingId] = useState<string | undefined>(),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [section, setSection] = useState(id || "home"),
    [preview, setPreview] = useState(false);
  const writable = can(user.role, module, true);
  const leadQuery = new URLSearchParams({
    search,
    status: filter,
    class: grade,
    source,
    assignedTo: assignee,
    from,
    to,
    sort,
    page: String(page),
  }).toString();
  const router = useRouter();
  const editorOpen = editor !== null;
  useEffect(() => {
    if (!editorOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const dialog = document.querySelector<HTMLElement>(".editor");
    const focusable = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          "button:not([disabled]),input,select,textarea,a[href]",
        ) || [],
      );
    focusable()[0]?.focus();
    const handle = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEditor(null);
        return;
      }
      if (event.key === "Tab") {
        const elements = focusable(),
          first = elements[0],
          last = elements.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", handle);
    return () => {
      document.removeEventListener("keydown", handle);
      previous?.focus();
    };
  }, [editorOpen]);
  const title = navigation.find((n) => n[0] === module)?.[1] || module;
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const route =
        module === "website"
          ? `${module}/${section}`
          : id
            ? `${module}/${id}`
            : module;
      fetch(`/api/manage/${route}?${leadQuery}`, { signal: controller.signal })
        .then(async (r) => {
          const body = await r.json();
          if (!r.ok) throw new Error(body.error);
          return body;
        })
        .then((value) => {
          setData(Array.isArray(value) ? { rows: value } : value);
          setLoading(false);
          setError("");
        })
        .catch((e) => {
          if (e.name !== "AbortError") {
            setError(e.message);
            setLoading(false);
          }
        });
    }, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [module, id, leadQuery, version, section]);
  async function write(path: string, payload: unknown, method = "POST") {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(`/api/manage/${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: method === "DELETE" ? undefined : JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error +
            (result.fields
              ? " " + Object.values(result.fields).flat().join(" ")
              : ""),
        );
      setNotice("Changes saved.");
      setVersion((v) => v + 1);
      return true;
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Unable to save.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editor) return;
    let payload = editor;
    if (module === "enquiries" && !editingId)
      payload = {
        ...editor,
        startedAt: Date.now() - 5000,
        idempotencyKey: crypto.randomUUID(),
        attribution: { utm_source: "Manual" },
      };
    if (
      await write(
        `${module}${editingId ? "/" + editingId : ""}`,
        payload,
        editingId ? "PATCH" : "POST",
      )
    )
      setEditor(null);
  }
  const rows = (data.rows || []) as Json[];
  const lead = data.lead as Json | undefined;
  const currentSection = (
    (data.snapshot as { sections?: Section[] })?.sections || sections
  ).find((s) => s.id === section)!;
  function editRow(row: Json) {
    const base =
      module === "staff"
        ? { role: "Read-only Viewer", active: true }
        : template(module, user);
    const values = Object.fromEntries(
      Object.keys(base).map((k) => [
        k,
        k === "active" ? Boolean(row[k]) : (row[k] ?? base[k]),
      ]),
    );
    setEditor(values);
    setEditingId(String(row.id));
  }
  return (
    <div className="admin-shell">
      <aside className={menu ? "sidebar open" : "sidebar"}>
        <Link prefetch={false} className="admin-logo" href="/">
          <img
            src="/images/logo.webp"
            alt="SRA International School"
            width="80"
            height="80"
          />
        </Link>
        <p className="nav-label">Admissions & website management</p>
        {centralAccess && user.role==="Super Administrator" && <Link prefetch={false} href={superAdminUrl}>Super Admin · Accounts & schools</Link>}
        <nav aria-label="Administration">
          {navigation
            .filter(([key]) => can(user.role, key) && !(centralAccess && key==="staff"))
            .map(([key, label, Icon]) => (
              <Link
                prefetch={false}
                key={key}
                href={key === "overview" ? "/" : `/${key}`}
                aria-current={module === key ? "page" : undefined}
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
        </nav>
      </aside>
      <div className="workspace">
        <header className="admin-topbar">
          <button
            className="menu-toggle secondary"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <span>Admin workspace &nbsp; / &nbsp; {title}</span>
          <Link prefetch={false} className="account-chip" href="/account">
            {user.name} <small>{user.role}</small>
          </Link>
          <button
            className="secondary"
            aria-label="Sign out"
            onClick={async () => {
              await fetch("/api/auth/sign-out", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: "{}",
              });
              router.push("/login");
              router.refresh();
            }}
          >
            <LogOut size={16} />
          </button>
        </header>
        <main id="main-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">Academic year 2027–28</p>
              <h1>{module === "overview" ? "Admissions overview" : title}</h1>
              <p>
                Manage enquiries, follow-ups and your school’s online presence.
              </p>
            </div>
            {module === "enquiries" && (
              <div className="actions">
                {["Super Administrator", "School Administrator"].includes(
                  user.role,
                ) && (
                  <Link
                    prefetch={false}
                    className="secondary"
                    href={`/api/manage/enquiries/export?${leadQuery}`}
                  >
                    Export current page
                  </Link>
                )}
                {writable && (
                  <button
                    onClick={() => {
                      setEditor(template(module, user));
                      setEditingId(undefined);
                    }}
                  >
                    <Plus size={15} />
                    New enquiry
                  </button>
                )}
              </div>
            )}
          </div>
          {demo && (
            <div className="mode-banner">
              Local demonstration · Fictional records only · Changes persist in
              the local database
            </div>
          )}
          {error && (
            <div role="alert" className="error-panel">
              {error}
              <button
                className="secondary"
                onClick={() => setVersion((v) => v + 1)}
              >
                Retry
              </button>
            </div>
          )}
          {notice && (
            <p role="status" className="notice">
              {notice}
            </p>
          )}
          {loading ? (
            <p role="status">Loading records…</p>
          ) : (
            <>
              {(module === "overview" || module === "marketing") && (
                <>
                  <div className="metrics">
                    {[
                      ["Total enquiries", data.total],
                      ["New enquiries", data.new],
                      ["Follow-ups due", data.due],
                      ["Consultations", data.visits],
                    ].map(([label, value]) => (
                      <article key={String(label)}>
                        <span>{String(label)}</span>
                        <strong>{String(value ?? 0)}</strong>
                        <small>Calculated from stored records</small>
                      </article>
                    ))}
                  </div>
                  <div className="dashboard-grid">
                    <section className="panel">
                      <h2>
                        {module === "overview" && can(user.role, "enquiries")
                          ? "Recent admission enquiries"
                          : "Enquiries by class and source"}
                      </h2>
                      {module === "overview" && can(user.role, "enquiries") && (
                        <div
                          className="table-scroll"
                          tabIndex={0}
                          role="region"
                          aria-label="Recent enquiries table"
                        >
                          <table>
                            <thead>
                              <tr>
                                <th>Parent / Lead ID</th>
                                <th>Class</th>
                                <th>Source</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {((data.recent || []) as Json[]).map((row) => (
                                <tr key={String(row.id)}>
                                  <td>
                                    <Link
                                      prefetch={false}
                                      href={"/enquiries/" + row.id}
                                    >
                                      <strong>{String(row.parentName)}</strong>
                                      <small>{String(row.id)}</small>
                                    </Link>
                                  </td>
                                  <td>Class {String(row.classRequested)}</td>
                                  <td>{String(row.source)}</td>
                                  <td>
                                    <span className="badge">
                                      {String(row.status)}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                      <h2>Class and source breakdown</h2>
                      <div
                        className="table-scroll"
                        tabIndex={0}
                        role="region"
                        aria-label="Class and source table"
                      >
                        <table>
                          <thead>
                            <tr>
                              <th>Class</th>
                              <th>Source</th>
                              <th>Status</th>
                              <th>Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {((data.groups || []) as Json[]).map((r, i) => (
                              <tr key={i}>
                                <td>Class {String(r.classRequested)}</td>
                                <td>{String(r.source)}</td>
                                <td>
                                  <span className="badge">
                                    {String(r.status)}
                                  </span>
                                </td>
                                <td>{String(r.count)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {!(data.groups as unknown[])?.length && (
                        <p className="empty">No enquiries yet.</p>
                      )}
                      {can(user.role, "enquiries") && (
                        <Link prefetch={false} href="/enquiries">
                          View admission enquiries →
                        </Link>
                      )}
                    </section>
                    <section className="panel">
                      <h2>Today’s follow-ups</h2>
                      <p>{String(data.due || 0)} tasks due or overdue.</p>
                      {can(user.role, "follow-ups") && (
                        <>
                          <ul className="task-list">
                            {((data.dueTasks || []) as Json[]).map((task) => (
                              <li key={String(task.id)}>
                                <strong>{String(task.title)}</strong>
                                <small>
                                  {new Date(String(task.dueAt)).toLocaleString(
                                    "en-IN",
                                    { timeZone: "Asia/Kolkata" },
                                  )}{" "}
                                  IST
                                </small>
                              </li>
                            ))}
                          </ul>
                          <Link prefetch={false} href="/follow-ups">
                            Manage follow-ups →
                          </Link>
                        </>
                      )}
                      <h2>Website status</h2>
                      <p>
                        {String((data.school as Json)?.admissionStatus || "")} ·{" "}
                        {String((data.school as Json)?.academicYear || "")}
                      </p>
                      <h2>Enquiry outcomes</h2>
                      <p>
                        {String(data.contacted || 0)} contacted ·{" "}
                        {String(data.admitted || 0)} admitted
                      </p>
                      <p>
                        Admission conversion:{" "}
                        {Number(data.total)
                          ? Math.round(
                              (Number(data.admitted || 0) /
                                Number(data.total)) *
                                100,
                            )
                          : 0}
                        %
                      </p>
                      <h2>Marketing integrations</h2>
                      <p>
                        Not configured. No tracking identifiers have been
                        invented.
                      </p>
                    </section>
                  </div>
                  {module === "marketing" && (
                    <div className="dashboard-grid">
                      {(
                        [
                          [
                            "Enquiries by campaign",
                            "campaignGroups",
                            "campaign",
                          ],
                          ["Enquiries by date (IST)", "dailyGroups", "date"],
                        ] as const
                      ).map(([title, key, label]) => (
                        <section className="panel" key={key}>
                          <h2>{title}</h2>
                          <div
                            className="table-scroll"
                            tabIndex={0}
                            role="region"
                            aria-label={title}
                          >
                            <table>
                              <thead>
                                <tr>
                                  <th>
                                    {label === "campaign" ? "Campaign" : "Date"}
                                  </th>
                                  <th>Enquiries</th>
                                </tr>
                              </thead>
                              <tbody>
                                {((data[key] || []) as Json[]).map((row) => (
                                  <tr key={String(row[label])}>
                                    <td>{String(row[label])}</td>
                                    <td>{String(row.count)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {!((data[key] || []) as Json[]).length && (
                            <p className="empty">No enquiries yet.</p>
                          )}
                          <small>
                            {key === "dailyGroups"
                              ? "Latest 90 dates with enquiries. Dates use Asia/Kolkata."
                              : "Up to 100 campaigns, ordered by enquiries. Unattributed means no campaign was supplied."}
                          </small>
                        </section>
                      ))}
                    </div>
                  )}
                </>
              )}
              {module === "enquiries" && !id && (
                <section className="panel">
                  <div className="filters">
                    <label>
                      <Search size={16} />
                      Search parent, mobile or enquiry ID
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value);
                          setPage(1);
                        }}
                      />
                    </label>
                    <label>
                      Status
                      <select
                        value={filter}
                        onChange={(e) => {
                          setFilter(e.target.value);
                          setPage(1);
                        }}
                      >
                        <option value="">All statuses</option>
                        {statuses.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Class
                      <select
                        value={grade}
                        onChange={(e) => {
                          setGrade(e.target.value);
                          setPage(1);
                        }}
                      >
                        <option value="">All classes</option>
                        {Array.from(
                          { length: 12 },
                          (_, index) => index + 1,
                        ).map((n) => (
                          <option key={n} value={n}>
                            Class {n}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <details className="advanced-filters">
                    <summary>Source, assignment, dates and sorting</summary>
                    <div className="filters">
                      <label>
                        Lead source
                        <input
                          value={source}
                          placeholder="Website, Manual or campaign source"
                          onChange={(event) => {
                            setSource(event.target.value);
                            setPage(1);
                          }}
                        />
                      </label>
                      {user.role !== "Admissions Staff" && (
                        <label>
                          Assigned staff ID
                          <input
                            value={assignee}
                            onChange={(event) => {
                              setAssignee(event.target.value);
                              setPage(1);
                            }}
                          />
                        </label>
                      )}
                      <label>
                        From date (IST)
                        <input
                          type="date"
                          value={from}
                          onChange={(event) => {
                            setFrom(event.target.value);
                            setPage(1);
                          }}
                        />
                      </label>
                      <label>
                        Through date (IST)
                        <input
                          type="date"
                          value={to}
                          min={from}
                          onChange={(event) => {
                            setTo(event.target.value);
                            setPage(1);
                          }}
                        />
                      </label>
                      <label>
                        Sort by date
                        <select
                          value={sort}
                          onChange={(event) => {
                            setSort(event.target.value);
                            setPage(1);
                          }}
                        >
                          <option value="newest">Newest first</option>
                          <option value="oldest">Oldest first</option>
                        </select>
                      </label>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => {
                          setSource("");
                          setAssignee("");
                          setFrom("");
                          setTo("");
                          setSearch("");
                          setFilter("");
                          setGrade("");
                          setSort("newest");
                          setPage(1);
                        }}
                      >
                        Clear filters
                      </button>
                    </div>
                  </details>
                  <div
                    className="table-scroll"
                    tabIndex={0}
                    role="region"
                    aria-label="Enquiries table"
                  >
                    <table>
                      <thead>
                        <tr>
                          <th>Parent / Lead ID</th>
                          <th>Class</th>
                          <th>Source</th>
                          <th>Status</th>
                          <th>Received</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r) => (
                          <tr key={String(r.id)}>
                            <td>
                              <Link
                                prefetch={false}
                                href={`/enquiries/${r.id}`}
                              >
                                <strong>{String(r.parentName)}</strong>
                                <small>{String(r.id)}</small>
                              </Link>
                            </td>
                            <td>Class {String(r.classRequested)}</td>
                            <td>{String(r.source)}</td>
                            <td>
                              <span className="badge">{String(r.status)}</span>
                            </td>
                            <td>
                              {new Date(String(r.createdAt)).toLocaleDateString(
                                "en-IN",
                                { timeZone: "Asia/Kolkata" },
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {!rows.length && (
                    <p className="empty">No matching enquiries.</p>
                  )}
                  <div className="pagination">
                    <span>
                      {String(data.total || 0)} enquiries · Page {page}
                    </span>
                    <button
                      className="secondary"
                      disabled={page === 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      Previous
                    </button>
                    <button
                      className="secondary"
                      disabled={page * 25 >= Number(data.total)}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                    </button>
                  </div>
                </section>
              )}
              {module === "enquiries" && lead && (
                <div className="dashboard-grid">
                  <section className="panel">
                    <h2>{String(lead.parentName)}</h2>
                    <dl>
                      {Object.entries(lead)
                        .filter(
                          ([k]) =>
                            ![
                              "attribution",
                              "idempotencyKey",
                              "deletedAt",
                            ].includes(k),
                        )
                        .map(([k, v]) => (
                          <div key={k}>
                            <dt>{labels[k] || k}</dt>
                            <dd>{String(v ?? "Unassigned")}</dd>
                          </div>
                        ))}
                    </dl>
                    {writable && (
                      <>
                        <label>
                          Status
                          <select
                            value={String(lead.status)}
                            onChange={(e) =>
                              write(
                                `enquiries/${id}`,
                                { status: e.target.value },
                                "PATCH",
                              )
                            }
                          >
                            {statuses.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        </label>
                        <button
                          onClick={() => {
                            setEditingId(id);
                            setEditor({
                              parentName: lead.parentName,
                              childName: lead.childName,
                              residentialArea: lead.residentialArea,
                              currentSchool: lead.currentSchool,
                              questions: lead.questions,
                              ...(user.role === "Admissions Staff"
                                ? {}
                                : { assignedTo: lead.assignedTo }),
                            });
                          }}
                        >
                          Edit enquiry
                        </button>
                      </>
                    )}
                  </section>
                  <section className="panel">
                    <h2>Internal notes</h2>
                    {((data.notes || []) as Json[]).map((n) => (
                      <article className="note" key={String(n.id)}>
                        <p>{String(n.body)}</p>
                        <small>{String(n.createdAt)}</small>
                      </article>
                    ))}
                    {writable && (
                      <form
                        method="post"
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const form = e.currentTarget;
                          const note = new FormData(form).get("note");
                          if (await write(`enquiries/${id}`, { note }, "PATCH"))
                            form.reset();
                        }}
                      >
                        <label>
                          Add a note
                          <textarea name="note" required maxLength={1500} />
                        </label>
                        <button disabled={busy}>Save note</button>
                      </form>
                    )}
                    <h2>Activity history</h2>
                    {((data.history || []) as Json[]).map((h) => (
                      <p key={String(h.id)}>
                        {String(h.action)} <small>{String(h.createdAt)}</small>
                      </p>
                    ))}
                  </section>
                </div>
              )}
              {module === "website" && (
                <section className="panel">
                  <label>
                    Homepage section
                    <select
                      value={section}
                      onChange={(e) => {
                        setSection(e.target.value);
                        setEditor(null);
                      }}
                    >
                      {sectionIds.map((s, i) => (
                        <option key={s} value={s}>
                          {i + 1}. {s}
                        </option>
                      ))}
                    </select>
                  </label>
                  <h2>{currentSection?.title}</h2>
                  <p>{currentSection?.body}</p>
                  {writable && (
                    <button
                      onClick={() => {
                        setEditor({ ...currentSection });
                        setEditingId(section);
                      }}
                    >
                      Edit section
                    </button>
                  )}
                  <h2>Revision history</h2>
                  {((data.revisions || []) as Json[]).map((r) => (
                    <div className="revision" key={String(r.id)}>
                      <span>
                        {String(r.state)} ·{" "}
                        {new Date(String(r.createdAt)).toLocaleString("en-IN", {
                          timeZone: "Asia/Kolkata",
                        })}{" "}
                        · {String(r.authorId)}
                      </span>
                      {writable && (
                        <button
                          className="secondary"
                          onClick={() =>
                            write(`website/${section}`, {
                              action: "restore",
                              revisionId: r.id,
                            })
                          }
                        >
                          Restore as draft
                        </button>
                      )}
                      <button
                        className="secondary"
                        onClick={() => {
                          setEditor(JSON.parse(String(r.data)));
                          setEditingId(section);
                        }}
                      >
                        Open revision
                      </button>
                    </div>
                  ))}
                </section>
              )}
              {(module === "settings" || module === "school-day") && (
                <section className="panel">
                  <p>
                    Changes are validated before becoming public. Keep the
                    published school hours and proposed schedule consistent.
                  </p>
                  <button
                    onClick={() => {
                      setEditor(
                        module === "settings"
                          ? data
                          : { schedule: data.rows || schedule },
                      );
                      setEditingId(module);
                    }}
                  >
                    Edit {title.toLowerCase()}
                  </button>
                  <pre>{JSON.stringify(data, null, 2)}</pre>
                </section>
              )}
              {module === "account" && <Mfa />}
              {module === "account" && (
                <section className="panel">
                  <h2>{user.name}</h2>
                  <p>{user.email}</p>
                  <p>{user.role}</p>
                  <Link prefetch={false} href="/forgot-password">
                    Request a secure password reset
                  </Link>
                </section>
              )}
              {![
                "overview",
                "marketing",
                "enquiries",
                "website",
                "settings",
                "school-day",
                "account",
              ].includes(module) && (
                <section className="panel">
                  <div className="panel-title">
                    <h2>{title}</h2>
                    {writable && module !== "audit-logs" && (
                      <button
                        onClick={() => {
                          setEditor(template(module, user));
                          setEditingId(undefined);
                        }}
                      >
                        <Plus size={15} />
                        Add record
                      </button>
                    )}
                  </div>
                  {module === "staff" && (
                    <p>
                      Create staff accounts with a unique initial password.
                      Share credentials through your approved secure channel.
                      Role changes revoke existing sessions.
                    </p>
                  )}
                  {module === "campus-gallery" && (
                    <label>
                      Upload JPEG, PNG or WebP (maximum 12 MB)
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={busy}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setBusy(true);
                          try {
                            const response = await fetch("/api/media", {
                              method: "POST",
                              headers: { "Content-Type": file.type },
                              body: file,
                            });
                            const value = await response.json();
                            if (!response.ok) throw new Error(value.error);
                            setNotice(
                              "Image stored: " +
                                value.path +
                                ". Edit its caption and alternative text before publishing.",
                            );
                            setVersion((v) => v + 1);
                          } catch (error) {
                            setNotice(
                              error instanceof Error
                                ? error.message
                                : "Upload failed.",
                            );
                          } finally {
                            setBusy(false);
                            e.target.value = "";
                          }
                        }}
                      />
                    </label>
                  )}
                  <div
                    className="table-scroll"
                    tabIndex={0}
                    role="region"
                    aria-label={`${title} table`}
                  >
                    <table>
                      <thead>
                        <tr>
                          <th>Record</th>
                          <th>Details</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r) => (
                          <tr key={String(r.id)}>
                            <td>
                              {String(
                                r.title ||
                                  r.name ||
                                  r.question ||
                                  r.action ||
                                  r.id,
                              )}
                              <small>{String(r.id)}</small>
                            </td>
                            <td>
                              {String(
                                r.dueAt
                                  ? new Date(String(r.dueAt)).toLocaleString(
                                      "en-IN",
                                      { timeZone: "Asia/Kolkata" },
                                    )
                                  : r.role || r.description || r.resource || "",
                              )}
                            </td>
                            <td>
                              <span className="badge">
                                {String(
                                  r.status ||
                                    (r.published
                                      ? "Published"
                                      : r.active
                                        ? "Active"
                                        : "Draft"),
                                )}
                              </span>
                            </td>
                            <td>
                              {writable && module !== "audit-logs" && (
                                <>
                                  <button
                                    className="secondary"
                                    onClick={() => editRow(r)}
                                  >
                                    Edit
                                  </button>
                                  {module !== "staff" && (
                                    <button
                                      className="secondary"
                                      onClick={() => {
                                        if (
                                          window.confirm("Archive this record?")
                                        )
                                          void write(
                                            `${module}/${r.id}`,
                                            {},
                                            "DELETE",
                                          );
                                      }}
                                    >
                                      Archive
                                    </button>
                                  )}
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {!rows.length && (
                    <p className="empty">
                      No records yet. Add the first record when information is
                      confirmed.
                    </p>
                  )}
                </section>
              )}
            </>
          )}
          <footer>
            SRA International School · Administration · Staff times shown in
            Asia/Kolkata
          </footer>
        </main>
      </div>
      {editor && (
        <div className="modal-backdrop">
          <section
            className="editor"
            role="dialog"
            aria-modal="true"
            aria-labelledby="editor-title"
          >
            <div className="panel-title">
              <h2 id="editor-title">
                {editingId ? "Edit" : "Create"} {title.toLowerCase()}
              </h2>
              <button
                className="secondary"
                aria-label="Close editor"
                onClick={() => setEditor(null)}
              >
                <X />
              </button>
            </div>
            <form onSubmit={save} method="post">
              <div className="editor-fields">
                {Object.entries(editor).map(([k, v]) => (
                  <Field
                    key={k}
                    name={k}
                    value={v}
                    module={module}
                    onChange={(value) => setEditor({ ...editor, [k]: value })}
                  />
                ))}
              </div>
              {module === "website" ? (
                <>
                  <div className="actions">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        write(`website/${section}`, {
                          action: "draft",
                          content: editor,
                        })
                      }
                    >
                      Save draft
                    </button>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => setPreview(!preview)}
                    >
                      Review text
                    </button>
                    <Link
                      prefetch={false}
                      className="secondary"
                      href={`/preview/${section}`}
                      target="_blank"
                      rel="noopener"
                    >
                      Preview saved draft in full layout
                    </Link>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        write(`website/${section}`, {
                          action: "publish",
                          content: editor,
                        })
                      }
                    >
                      Publish
                    </button>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() =>
                        write(`website/${section}`, { action: "unpublish" })
                      }
                    >
                      Restore bundled content
                    </button>
                  </div>
                  {preview && (
                    <article className="content-preview">
                      <small>{String(editor.eyebrow)}</small>
                      <h2>{String(editor.title)}</h2>
                      <p>{String(editor.body)}</p>
                      <p>
                        Button: {String(editor.buttonLabel)} →{" "}
                        {String(editor.buttonHref)}
                      </p>
                    </article>
                  )}
                </>
              ) : module === "settings" || module === "school-day" ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (
                      await write(
                        module,
                        module === "school-day" ? editor.schedule : editor,
                      )
                    )
                      setEditor(null);
                  }}
                >
                  Save settings
                </button>
              ) : (
                <button disabled={busy}>
                  {busy ? "Saving…" : "Save record"}
                </button>
              )}
              <p role="status">{notice}</p>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
