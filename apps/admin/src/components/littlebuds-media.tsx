"use client";
import { useState, useEffect, type FormEvent } from "react";
import { mediaCatalog } from "../../../littlebuds/src/lib/media/catalog";
type Item = {
  id: string;
  alt: string;
  desktop?: { url: string; position: { x: number; y: number } };
  mobile?: { url: string; position: { x: number; y: number } };
};
export default function LittleBudsMedia() {
  const [records, setRecords] = useState<Item[]>([]),
    [slot, setSlot] = useState("hero-learning"),
    [alt, setAlt] = useState(""),
    [desktop, setDesktop] = useState(""),
    [mobile, setMobile] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  async function load() {
    const response = await fetch("/api/manage/media");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    setRecords(data.rows);
    return data.rows as Item[];
  }
  useEffect(() => {
    const controller=new AbortController();
    fetch('/api/manage/media',{signal:controller.signal}).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error);setRecords(data.rows);const first=(data.rows as Item[]).find(r=>r.id==='hero-learning');setAlt(first?.alt||'Teacher and Montessori learning');setDesktop(first?.desktop?.url||'');setMobile(first?.mobile?.url||'')}).catch(error=>{if(error.name!=='AbortError')setMessage(error.message)});
    return()=>controller.abort();
  }, []);
  function select(id: string) {
    setSlot(id);
    const item = records.find((r) => r.id === id);
    setAlt(item?.alt || mediaCatalog.find((r) => r.id === id)?.alt || "");
    setDesktop(item?.desktop?.url || "");
    setMobile(item?.mobile?.url || "");
    setMessage("");
  }
  async function upload(file: File, layout: "desktop" | "mobile") {
    setBusy(true);
    try {
      const response = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (layout === "desktop") setDesktop(data.path);
      else setMobile(data.path);
      setMessage("Image uploaded. Publish to update the website.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const variant = (url: string) =>
        url ? { url, position: { x: 50, y: 50 } } : undefined;
      const response = await fetch("/api/manage/media/" + slot, {
          method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: slot,
          alt,
          desktop: variant(desktop),
          mobile: variant(mobile),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      await load();
      setMessage("Website images published.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Publication failed.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      <h2>Website photographs</h2>
      <p>
        Upload approved photographs for desktop and mobile. Empty replacements
        keep the original approved image.
      </p>
      <form onSubmit={save}>
        <label>
          Image position
          <select value={slot} onChange={(e) => select(e.target.value)}>
            {mediaCatalog
              .filter((item) => item.kind === "photo")
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.section} — {item.label}
                </option>
              ))}
          </select>
        </label>
        <label>
          Image description
          <input
            value={alt}
            required
            maxLength={300}
            onChange={(e) => setAlt(e.target.value)}
          />
        </label>
        {(["desktop", "mobile"] as const).map((layout) => (
          <div key={layout}>
            <label>
              {layout === "desktop"
                ? "Desktop photograph"
                : "Mobile photograph"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void upload(file, layout);
                }}
              />
            </label>
            {(layout === "desktop" ? desktop : mobile) && (
              <>
                <img
                  className="media-preview"
                  src={layout === "desktop" ? desktop : mobile}
                  alt={alt || "Uploaded photograph"}
                  width={320}
                  height={180}
                />
                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    layout === "desktop" ? setDesktop("") : setMobile("")
                  }
                >
                  Use original {layout} image
                </button>
              </>
            )}
          </div>
        ))}
        <button disabled={busy}>
          {busy ? "Saving…" : "Publish photographs"}
        </button>
        <p role="status">{message}</p>
      </form>
    </section>
  );
}
