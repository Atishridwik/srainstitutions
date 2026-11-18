"use client";
import { useEffect } from "react";
export default function PreviewControls({
  section,
  savedAt,
}: {
  section: string;
  savedAt: string;
}) {
  useEffect(() => {
    const blockNavigation = (event: MouseEvent) => {
      const link = (event.target as Element)?.closest("a");
      if (link && !link.getAttribute("href")?.startsWith("#"))
        event.preventDefault();
    };
    document.addEventListener("click", blockNavigation, true);
    document.getElementById(section)?.scrollIntoView();
    return () => document.removeEventListener("click", blockNavigation, true);
  }, [section]);
  return (
    <aside className="draft-preview-bar" aria-label="Draft preview information">
      <div>
        <strong>Saved draft preview</strong>
        <small>
          {new Date(savedAt).toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          })}{" "}
          IST · Navigation and enquiry submission are disabled.
        </small>
      </div>
      <button
        type="button"
        onClick={() => window.location.assign("/website/" + section)}
      >
        Return to editor
      </button>
    </aside>
  );
}
