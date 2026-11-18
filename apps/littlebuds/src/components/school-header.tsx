"use client";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo, PHONE, WhatsAppLink } from "./school-ui";

const links = [["Home", "home"], ["Our School", "our-school"], ["Programs", "programs"], ["School Life", "school-life"], ["Admissions", "admissions"], ["Contact", "contact"]] as const;

export default function SchoolHeader({ basePath = "/" }: { basePath?: string }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section[id]"));
    const group: Record<string, string> = { philosophy: "our-school", campus: "school-life", gallery: "school-life" };
    let scheduled = false;
    const update = () => {
      const offset = (document.querySelector(".school-header")?.getBoundingClientRect().height || 64) + 80;
      const current = sections.findLast(section => section.getBoundingClientRect().top <= offset);
      if (current) setActive(group[current.id] || current.id);
      scheduled = false;
    };
    const onScroll = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <div className="school-topbar"><span>SRA LITTLE BUDS ACADEMY <b>•</b> SULUR, COIMBATORE</span><a href="tel:+919865875567">Call: {PHONE}</a></div>
    <header className="school-header"><div className="header-inner"><Logo href={`${basePath}#home`} />
      <nav className="desktop-nav" aria-label="Main navigation">{links.map(([label, id]) => <a key={id} href={`${basePath}#${id}`} className={active === id ? "is-active" : ""} aria-current={active === id ? "location" : undefined}>{label}</a>)}</nav>
      <button ref={toggle} className="menu-toggle" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(value => !value)}>{open ? <X /> : <Menu />}</button>
      <div className="header-contact"><WhatsAppLink /></div></div>
      <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation" hidden={!open}>{links.map(([label, id]) => <a key={id} href={`${basePath}#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => { setActive(id); setOpen(false); }}>{label}</a>)}</nav>
    </header>
  </>;
}
