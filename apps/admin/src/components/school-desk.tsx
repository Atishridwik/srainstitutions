"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { internationalImageSlots, type HeroCopy, type ImageSlot } from "@sra/platform/website-media";
import { mediaCatalog } from "../../../littlebuds/src/lib/media/catalog";

import EnquiryDashboard from "./enquiry-dashboard";
import { api, messageOf, signOut, write } from "./school-admin-api";
import "./enquiry-dashboard.css";

type School = "international" | "littlebuds";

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

export default function SchoolDesk({ school, username, section, superAdmin, superAdminUrl }: { school: School; username: string; section: "website" | "enquiries" | "campus-visits"; superAdmin: boolean; superAdminUrl: string }) {
  const [accountMessage, setAccountMessage] = useState("");
  const schoolName = school === "international" ? "SRA International School" : "SRA Little Buds Academy";

  return (
    <div className="enquiries-workspace">
      <header className="enquiries-topbar">
        <div className="enquiries-topbar-inner">
          <strong className="enquiries-school-name">{schoolName}</strong>
          <nav aria-label="School admin navigation" className="enquiries-nav">
            <Link href="/enquiries" prefetch={false} aria-current={section === "enquiries" ? "page" : undefined}>
              Enquiries
            </Link>
            {school === "littlebuds" && (
              <Link href="/campus-visits" prefetch={false} aria-current={section === "campus-visits" ? "page" : undefined}>
                Campus Visits
              </Link>
            )}
            <Link href="/website" prefetch={false} aria-current={section === "website" ? "page" : undefined}>
              Website Customisations
            </Link>
          </nav>
          <div className="enquiries-account">
            <span>{username}</span>
            {superAdmin && <a href={superAdminUrl}>Super Admin</a>}
            <button className="secondary" onClick={() => void signOut().catch((error) => setAccountMessage(messageOf(error)))}>
              Sign out
            </button>
          </div>
        </div>
      </header>
      {accountMessage && <p className="enquiries-content" role="status">{accountMessage}</p>}
      {section !== "website" ? <EnquiryDashboard key={section} school={school} visits={section === "campus-visits"} /> : (
        <main className="super-dashboard">
          <h1>Website Customisations</h1>
          <WebsiteEditor school={school} />
        </main>
      )}
    </div>
  );
}
