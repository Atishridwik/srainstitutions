"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { childAgeGroups, internationalGrades, littleBudsGrades, statuses } from "@sra/platform/validation";
import { internationalImageSlots, type HeroCopy, type ImageSlot } from "@sra/platform/website-media";
import { mediaCatalog } from "../../../littlebuds/src/lib/media/catalog";

type School = "international" | "littlebuds";
type Count = { label: string; count: number };
type Lead = {
  id: string; parentName: string; mobile: string; classRequested: number | string;
  residentialArea?: string; ageGroup?: string; status: string; source: string; createdAt: string;
  childName?: string; currentSchool?: string; questions?: string;
};
type Report = {
  rows: Lead[]; total: number; breakdown: Record<string, Count[]>;
  filters: Partial<Record<"areas" | "ages" | "grades" | "sources" | "campaigns", Count[]>>;
  searchTopics?: Count[];
};

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { cache: "no-store", ...init });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "The request could not be completed.");
  return data;
}

const write = (method: string, data: unknown) => ({
  method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
});
const messageOf = (error: unknown) => error instanceof Error ? error.message : "Please try again.";

function WebsiteEditor({ school }: { school: School }) {
  const [hero, setHero] = useState<HeroCopy | null>(null);
  const [images, setImages] = useState<ImageSlot[]>([]);
  const [library, setLibrary] = useState<{ name: string; createdAt: number }[]>([]);
  const [libraryName, setLibraryName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const catalogue = school === "international"
    ? internationalImageSlots.map((item) => ({ ...item, desktop: item.path, mobile: item.path }))
    : mediaCatalog.map((item) => ({ id: item.id, label: `${item.section}: ${item.label}`, desktop: item.desktop.url, mobile: item.mobile.url }));
  const [selected, setSelected] = useState(school === "international" ? "front-1440.webp" : "hero-learning");
  const [draft, setDraft] = useState<ImageSlot | null>(null);
  const active = catalogue.find((item) => item.id === selected)!;
  const photo = draft ?? images.find((item) => item.id === selected) ?? { id: selected, alt: active.label };
  const publicUrl = school === "international" ? "https://srainternational.srainstitutions.in" : "https://sralittlebuds.srainstitutions.in";

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      api<HeroCopy>("/api/manage/hero-copy", { signal: controller.signal }),
      api<{ rows: ImageSlot[] }>("/api/manage/media", { signal: controller.signal }),
      api<typeof library>("/api/media", { signal: controller.signal }),
    ]).then(([copy, media, files]) => { setHero(copy); setImages(media.rows); setLibrary(files); }).catch((error) => {
      if (error.name !== "AbortError") setMessage(messageOf(error));
    });
    return () => controller.abort();
  }, []);

  async function saveHero(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await api("/api/manage/hero-copy", write("PATCH", hero));
      setMessage("Hero wording published.");
    } catch (error) { setMessage(messageOf(error)); }
    finally { setBusy(false); }
  }

  async function upload(file: File, format: "desktop" | "mobile") {
    setBusy(true);
    setMessage("");
    try {
      const uploaded = await api<{ path: string }>("/api/media", { method: "POST", headers: { "Content-Type": file.type }, body: file });
      setDraft({ ...photo, [format]: { url: uploaded.path, position: { x: 50, y: 50 } } });
      setLibrary((files) => [{name: uploaded.path.split("/").at(-1)!, createdAt: Date.now()}, ...files]);
      setMessage("Upload ready to preview. Publish image to update the site.");
    } catch (error) { setMessage(messageOf(error)); }
    finally { setBusy(false); }
  }

  async function deleteUpload() {
    if (!libraryName || !window.confirm("Delete this unused image from Cloudinary?")) return;
    setBusy(true);
    setMessage("");
    try {
      await api(`/api/media?name=${encodeURIComponent(libraryName)}`, {method: "DELETE"});
      setLibrary((files) => files.filter((file) => file.name !== libraryName));
      setLibraryName("");
      setDraft(null);
      setMessage("Unused upload deleted.");
    } catch (error) { setMessage(messageOf(error)); }
    finally { setBusy(false); }
  }

  async function saveMedia(remove = false) {
    setBusy(true);
    setMessage("");
    try {
      const path = `/api/manage/media/${encodeURIComponent(selected)}`;
      await api(path, remove ? { method: "DELETE" } : write("PATCH", photo));
      setImages((items) => [...items.filter((item) => item.id !== selected), ...(remove ? [] : [photo])]);
      setDraft(null);
      setMessage(remove ? "Replacement removed. The original image is back on the website." : "Website image published.");
    } catch (error) { setMessage(messageOf(error)); }
    finally { setBusy(false); }
  }

  return <>
    <section className="panel">
      <div className="panel-title"><h2>Hero wording</h2><a href={publicUrl} target="_blank" rel="noreferrer">View live website ↗</a></div>
      {hero ? <form onSubmit={saveHero}>
        <div className="form-grid">
          <label>Opening label<input value={hero.eyebrow} maxLength={80} onChange={(event) => setHero({ ...hero, eyebrow: event.target.value })} /></label>
          <label>Headline<textarea value={hero.title} required maxLength={140} rows={2} onChange={(event) => setHero({ ...hero, title: event.target.value })} /></label>
        </div>
        <label>Supporting text<textarea value={hero.body} maxLength={700} rows={3} onChange={(event) => setHero({ ...hero, body: event.target.value })} /></label>
        <button disabled={busy}>Publish hero wording</button>
      </form> : <p>Loading hero wording…</p>}
    </section>
    <section className="panel">
      <h2>Website images and logo</h2>
      <form onSubmit={(event) => { event.preventDefault(); void saveMedia(); }}>
        <label>Image position<select value={selected} disabled={busy} onChange={(event) => { setSelected(event.target.value); setDraft(null); setMessage(""); }}>
          {catalogue.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select></label>
        <label>Image description<input required minLength={3} maxLength={300} value={photo.alt} onChange={(event) => setDraft({ ...photo, alt: event.target.value })} /></label>
        <div className="form-grid">
          {(school === "littlebuds" ? ["desktop", "mobile"] as const : ["desktop"] as const).map((format) => <div key={`${selected}-${format}`}>
            <img className="media-preview" src={photo[format]?.url || active[format]} alt={photo.alt} width={320} height={180} />
            <label>{format === "desktop" ? "Replacement image" : "Mobile replacement"}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file, format);
            }} /></label>
          </div>)}
        </div>
        <div className="actions"><button disabled={busy}>Publish image</button><button type="button" className="secondary" disabled={busy || !images.some((item) => item.id === selected)} onClick={() => void saveMedia(true)}>Remove replacement</button></div>
        <p role="status">{message}</p>
      </form>
    </section>
    <section className="panel">
      <h2>Media library</h2>
      <label>Uploaded image<select value={libraryName} onChange={(event) => setLibraryName(event.target.value)}>
        <option value="">Choose an upload</option>
        {library.map(({ name, createdAt }) => <option key={name} value={name}>{new Date(createdAt).toLocaleDateString("en-IN")} · {name.slice(2, 10)}</option>)}
      </select></label>
      {libraryName && <>
        <img className="media-preview" src={`/images/uploads/${libraryName}`} alt="Selected upload preview" width={320} height={180} />
        <div className="actions">
          <button className="secondary" disabled={busy} onClick={() => setDraft({ ...photo, desktop: {url: `/images/uploads/${libraryName}`, position: {x: 50, y: 50}} })}>Use for selected position</button>
          <button className="secondary" disabled={busy} onClick={() => void deleteUpload()}>Delete unused upload</button>
        </div>
      </>}
    </section>
  </>;
}

function Enquiries({ school }: { school: School }) {
  const grades = school === "international" ? internationalGrades : littleBudsGrades;
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [report, setReport] = useState<Report | null>(null);
  const [revision, setRevision] = useState(0);
  const [creating, setCreating] = useState(false);
  const [active, setActive] = useState<Lead | null>(null);
  const [message, setMessage] = useState("");
  const [dimension, setDimension] = useState("Locality");
  const [busy, setBusy] = useState(false);
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();

  useEffect(() => {
    const controller = new AbortController();
    api<Report>(`/api/manage/enquiries?page=${page}&${query}`, { signal: controller.signal })
      .then(setReport).catch((error) => { if (error.name !== "AbortError") setMessage(messageOf(error)); });
    return () => controller.abort();
  }, [query, page, revision]);

  function filter(field: string, value: string) {
    setFilters((current) => ({ ...current, [field]: value }));
    setPage(1);
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const { grade, consent, ...details } = fields;
    setBusy(true);
    try {
      await api("/api/manage/enquiries", write("POST", {
        ...details, ...(school === "international" ? { classRequested: Number(grade) } : { program: grade }),
        consent: consent === "on", startedAt: Date.now() - 2000, idempotencyKey: crypto.randomUUID(), attribution: {},
      }));
      setMessage("Enquiry saved.");
      setCreating(false);
      setRevision((value) => value + 1);
    } catch (error) { setMessage(messageOf(error)); }
    finally { setBusy(false); }
  }

  async function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!active) return;
    const {status, note, residentialArea, ageGroup} = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      await api(`/api/manage/enquiries/${active.id}`, write("PATCH", {status, residentialArea, ageGroup, ...(note ? {note} : {})}));
      setActive(null);
      setRevision((value) => value + 1);
      setMessage("Enquiry updated.");
    } catch (error) { setMessage(messageOf(error)); }
    finally { setBusy(false); }
  }

  const options: Record<string, string[]> = {
    area: report?.filters?.areas?.map((group) => group.label) || [],
    class: [...new Set([...grades.map(String), ...(report?.filters?.grades?.map((group) => group.label) || [])])], age: report?.filters?.ages?.map((group) => group.label) || [],
    status: [...statuses], source: report?.filters?.sources?.map((group) => group.label) || [],
    campaign: report?.filters?.campaigns?.map((group) => group.label) || [],
  };
  const exportQuery = query ? `&${query}` : "";

  return <>
    <section className="panel">
      <div className="panel-title"><h2>Enquiry analysis</h2><button onClick={() => setCreating(!creating)}>{creating ? "Close form" : "New enquiry"}</button></div>
      <div className="form-grid">
        <label>Search<input type="search" placeholder="Name, phone, or enquiry reference" value={filters.search || ""} onChange={(event) => filter("search", event.target.value)} /></label>
        {Object.entries({ area: "Locality", class: "Grade", age: "Age group", status: "Status", source: "Source", campaign: "Campaign" }).map(([field, label]) => <label key={field}>{label}<select value={filters[field] || ""} onChange={(event) => filter(field, event.target.value)}><option value="">All</option>{options[field].map((value) => <option key={value}>{value}</option>)}</select></label>)}
        <label>From<input type="date" value={filters.from || ""} onChange={(event) => filter("from", event.target.value)} /></label>
        <label>To<input type="date" value={filters.to || ""} onChange={(event) => filter("to", event.target.value)} /></label>
      </div>
      <p><strong>{report?.total ?? "…"}</strong> matching enquiries</p>
      <label>Breakdown<select value={dimension} onChange={(event) => setDimension(event.target.value)}>{["Locality", "Grade", "Age", "Source", "Campaign", "Status", "Date"].map((item) => <option key={item}>{item}</option>)}</select></label>
      <ul>{report?.breakdown?.[dimension]?.slice(0, 12).map(({ label, count }) => <li key={label}>{label}: {count}</li>)}</ul>
      <div className="actions"><a className="secondary" href={`/api/manage/enquiries/export?aggregate=1${exportQuery}`}>Export analysis CSV</a><a className="secondary" href={`/api/manage/enquiries/export?detail=1${exportQuery}`}>Export filtered enquiries CSV</a></div>
      <p role="status">{message}</p>
    </section>
    {report?.searchTopics && <section className="panel">
      <h2>Search content priorities</h2>
      <p>Recent admissions interest helps identify which grade or programme needs clearer guidance. These counts cover the last 90 days for this school.</p>
      {report.searchTopics.length ? <ul>{report.searchTopics.map(({ label, count }) =>
        <li key={label}><strong>{label}</strong> · {count} enquiries. Review the eligibility and enquiry steps for this stage.</li>
      )}</ul> : <p>Priorities appear once a grade or programme has at least five eligible enquiries.</p>}
      <a href={school === "international" ? "https://srainternational.srainstitutions.in/academics" : "https://sralittlebuds.srainstitutions.in/programmes"}>
        View this school’s published learning guide
      </a>
    </section>}
    {creating && <section className="panel"><h2>New enquiry</h2><form onSubmit={create}>
      <div className="form-grid">
        <label>Parent or guardian<input name="parentName" required minLength={2} maxLength={100} /></label>
        <label>Mobile number<input name="mobile" type="tel" required maxLength={18} /></label>
        <label>Grade<select name="grade" required><option value="">Select grade</option>{grades.map((grade) => <option key={grade} value={grade}>{typeof grade === "number" ? `Class ${grade}` : grade}</option>)}</select></label>
        <label>Locality<input name="residentialArea" maxLength={150} /></label>
        <label>Child’s age group<select name="ageGroup" defaultValue=""><option value="">Not shared</option>{childAgeGroups.map((age) => <option key={age}>{age}</option>)}</select></label>
      </div>
      <label>Questions<textarea name="questions" maxLength={1500} /></label>
      <label><input name="consent" type="checkbox" required /> Parent or guardian agreed to be contacted about this enquiry</label>
      <button disabled={busy}>Save enquiry</button>
    </form></section>}
    <section className="panel"><h2>Enquiry data</h2><div className="table-scroll"><table><thead><tr><th>Parent</th><th>Phone</th><th>Grade</th><th>Locality</th><th>Age</th><th>Status</th><th>Source</th><th>Date</th><th>Review</th></tr></thead><tbody>
      {report?.rows.map((lead) => <tr key={lead.id}><td>{lead.parentName}</td><td>{lead.mobile}</td><td>{lead.classRequested}</td><td>{lead.residentialArea || "—"}</td><td>{lead.ageGroup || "—"}</td><td>{lead.status}</td><td>{lead.source}</td><td>{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(lead.createdAt))}</td><td><button className="secondary" onClick={() => setActive(lead)}>Open</button></td></tr>)}
    </tbody></table></div>
      {report && !report.rows.length && <p>No enquiries match these filters.</p>}
      <div className="actions"><button className="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page}</span><button className="secondary" disabled={page * 25 >= (report?.total || 0)} onClick={() => setPage(page + 1)}>Next</button></div>
    </section>
    {active && <section className="panel" key={active.id}><div className="panel-title"><h2>{active.parentName}</h2><button className="secondary" onClick={() => setActive(null)}>Close</button></div>
      <p>{active.questions || "No questions supplied."}</p><form onSubmit={update}>
        <label>Status<select name="status" defaultValue={active.status}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
        <label>Locality<input name="residentialArea" maxLength={150} defaultValue={active.residentialArea} /></label>
        <label>Age group<input name="ageGroup" maxLength={30} defaultValue={active.ageGroup} /></label>
        <label>Internal note<textarea name="note" maxLength={1500} /></label><button disabled={busy}>Save changes</button>
      </form>
    </section>}
  </>;
}

export default function SchoolDesk({ school, username, section, superAdmin, superAdminUrl }: { school: School; username: string; section: "website" | "enquiries"; superAdmin: boolean; superAdminUrl: string }) {
  const website = section === "website";
  return <main className="super-dashboard">
    <header className="panel-title"><div><p className="eyebrow">{school === "international" ? "SRA International School" : "SRA Little Buds Academy"}</p><h1>{website ? "Website Customisations" : "Enquiries"}</h1><p>Signed in as {username}</p></div>
      <div className="actions">{superAdmin && <a href={superAdminUrl}>Super Admin</a>}<button className="secondary" onClick={async () => {
        await api("/api/auth/sign-out", write("POST", {}));
        window.location.assign("/login");
      }}>Sign out</button></div>
    </header>
    <nav className="actions" aria-label="School admin navigation"><Link href="/website" aria-current={website ? "page" : undefined} className="secondary">Website Customisations</Link><Link href="/enquiries" aria-current={!website ? "page" : undefined} className="secondary">Enquiries</Link></nav>
    {website ? <WebsiteEditor school={school} /> : <Enquiries school={school} />}
  </main>;
}
