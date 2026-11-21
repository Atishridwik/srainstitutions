"use client";
import { SiteImage } from "./site-image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { childAgeGroups } from "@sra/platform/validation";
import { SubmissionConfirmation } from "@sra/ui/components/submission-confirmation";
import {
  ArrowLeft,
  ArrowRight,
  Menu,
  X,
  BookOpen,
  Users,
  Building2,
  Activity,
  Sprout,
  Shield,
  Clock,
} from "lucide-react";
import {
  categories,
  services,
  stages,
  settings as defaults,
  type Snapshot,
  type ContentItem,
} from "@sra/platform/content";
export const icons = [
  Users,
  BookOpen,
  Building2,
  Activity,
  Sprout,
  Shield,
  Clock,
];
function tabKeys(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  total: number,
  select: (value: number) => void,
) {
  let next = index;
  if (["ArrowRight", "ArrowDown"].includes(event.key))
    next = (index + 1) % total;
  else if (["ArrowLeft", "ArrowUp"].includes(event.key))
    next = (index + total - 1) % total;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = total - 1;
  else return;
  event.preventDefault();
  select(next);
  event.currentTarget.parentElement
    ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    [next]?.focus();
}
export const enquiryFormHref = "/admission-enquiry#enquiry-form";

export function Header({ hero = false }: { hero?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 60);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      className={`site-header${hero ? " hero-header" : ""}${scrolled ? " scrolled" : ""}${open ? " menu-open" : ""}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <Link
        prefetch={false}
        href="/"
        className="brand"
        aria-label="SRA International School home"
      >
        <SiteImage
          src="/images/campus/logo.webp"
          width="92"
          height="92"
          alt="SRA International School — Success Through Endeavour"
        />
      </Link>
      <nav aria-label="Main navigation" className={open ? "open" : ""}>
        {[
          ["Home", "/"],
          ["About Us", "/about"],
          ["Academics", "/academics"],
          ["Campus", "/campus"],
          ["Student Life", "/student-life"],
          ["Admissions", "/admissions"],
        ].map(([label, href]) => (
          <Link
            prefetch={false}
            key={href}
            href={href}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Link
        prefetch={false}
        className="button outline contact-link"
        href="/contact"
      >
        Contact
      </Link>
      <a className="button small" href={enquiryFormHref}>
        Enquire Now <ArrowRight size={14} />
      </a>
      <button
        className="menu"
        aria-expanded={open}
        aria-label={open ? "Close navigation" : "Open navigation"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
export function Gallery({
  title = "Spaces, Purposefully\nDesigned.",
  eyebrow = "Campus & Infrastructure",
}: {
  title?: string;
  eyebrow?: string;
}) {
  const [index, setIndex] = useState(0),
    [start, setStart] = useState(0);
  const names = ["front", "side", "aerial"];
  const change = (n: number) => setIndex((index + n + 3) % 3);
  return (
    <div
      className="campus-gallery"
      onTouchStart={(e) => setStart(e.changedTouches[0].clientX)}
      onTouchEnd={(e) => {
        const delta = e.changedTouches[0].clientX - start;
        if (Math.abs(delta) > 45) change(delta < 0 ? 1 : -1);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") change(1);
        if (e.key === "ArrowLeft") change(-1);
      }}
      role="region"
      aria-label="Campus architectural gallery"
      tabIndex={0}
    >
      <SiteImage
        src={`/images/campus/${names[index]}-1440.webp`}
        srcSet={[480, 768, 1080, 1440, 1672]
          .map((w) => `/images/campus/${names[index]}-${w}.webp ${w}w`)
          .join(",")}
        sizes="(max-width:700px) 100vw, 95vw"
        alt={`${names[index]} elevation architectural visualization of the upcoming campus`}
        width="1672"
        height="941"
      />
      <div className="gallery-caption">
        <p className="eyebrow">{eyebrow}</p>
        <h2>
          {title.split("\n").map((line, i) => (
            <span key={i}>
              {i > 0 && <br />}
              {line}
            </span>
          ))}
        </h2>
      </div>
      <div className="acreage">
        <Building2 />
        <strong>2.57 Acres</strong>
        <small>Academic campus</small>
        <Activity />
        <strong>2.4 Acres</strong>
        <small>Separate sports grounds</small>
      </div>
      <div className="gallery-controls">
        <button aria-label="Previous campus image" onClick={() => change(-1)}>
          <ArrowLeft />
        </button>
        {names.map((n, i) => (
          <button
            key={n}
            aria-label={`Show ${n} view`}
            aria-pressed={index === i}
            className="dot"
            onClick={() => setIndex(i)}
          />
        ))}
        <button aria-label="Next campus image" onClick={() => change(1)}>
          <ArrowRight />
        </button>
      </div>
      <small className="image-label">
        Architectural visualization · Campus under development
      </small>
    </div>
  );
}
export function Stages({
  items = stages,
}: {
  items?: ContentItem[] | typeof stages;
}) {
  const [index, setIndex] = useState(0);
  return (
    <>
      <div className="stage-tabs" role="tablist" aria-label="Learning stages">
        <em>
          Our Learning
          <br />
          Stages
        </em>
        {items.map((s, i) => (
          <button
            key={s.title}
            role="tab"
            id={`stage-${i}`}
            aria-selected={i === index}
            aria-controls="stage-detail"
            tabIndex={i === index ? 0 : -1}
            onKeyDown={(event) => tabKeys(event, i, items.length, setIndex)}
            onClick={() => setIndex(i)}
          >
            <Sprout />
            <span>
              <strong>{s.title}</strong>
              <small>{s.subtitle}</small>
            </span>
          </button>
        ))}
      </div>
      <p
        id="stage-detail"
        role="tabpanel"
        aria-labelledby={`stage-${index}`}
        className="stage-detail"
      >
        {items[index]?.description}
      </p>
    </>
  );
}
export function Activities({ items }: { items?: ContentItem[] }) {
  const [index, setIndex] = useState(0);
  const options = items?.length
    ? items.map((i) => ({ ...i, items: i.subtitle }))
    : categories;
  const c = options[index] || options[0];
  return (
    <>
      <div
        className="category-tabs"
        role="tablist"
        aria-label="Activity categories"
      >
        {options.map((c, i) => (
          <button
            key={c.title}
            role="tab"
            aria-selected={index === i}
            id={`activity-${i}`}
            aria-controls="activity-detail"
            tabIndex={i === index ? 0 : -1}
            onKeyDown={(event) => tabKeys(event, i, options.length, setIndex)}
            onClick={() => setIndex(i)}
          >
            {c.title}
          </button>
        ))}
      </div>
      <div
        className="activity-panel"
        id="activity-detail"
        role="tabpanel"
        aria-labelledby={`activity-${index}`}
        tabIndex={0}
      >
        <figure>
          <SiteImage
            src={
              c.image.startsWith("/")
                ? c.image
                : `/images/campus/${c.image}.webp`
            }
            width="600"
            height="330"
            alt={`Illustrative ${c.title.toLowerCase()} activity`}
            loading="lazy"
          />
          <figcaption>
            Illustrative activity image · Planned opportunities
          </figcaption>
        </figure>
        <div>
          <p className="eyebrow">Planned programme</p>
          <h3>{c.title}</h3>
          <p>{c.items}</p>
          <p>{c.description}</p>
          <Link prefetch={false} className="text-link" href="/student-life">
            Explore student life →
          </Link>
        </div>
      </div>
    </>
  );
}
export function Care({
  settings,
  items = services,
}: {
  settings: Snapshot["settings"];
  items?: ContentItem[];
}) {
  const [index, setIndex] = useState(0);
  const s = items[index] || services[0];
  return (
    <>
      <div className="service-explorer">
        <div className="service-list" role="tablist" aria-label="Care services">
          {items.map((item, i) => (
            <button
              key={item.title}
              role="tab"
              aria-selected={i === index}
              id={`care-${i}`}
              aria-controls="care-detail"
              tabIndex={i === index ? 0 : -1}
              onKeyDown={(event) => tabKeys(event, i, items.length, setIndex)}
              onClick={() => setIndex(i)}
            >
              <small>{String(i + 1).padStart(2, "0")}</small>
              <span>
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
              </span>
              <ArrowRight size={15} />
            </button>
          ))}
        </div>
        <figure className="service-image">
          <SiteImage
            src={
              s.image.startsWith("/")
                ? s.image
                : `/images/campus/${["front", "side"].includes(s.image) ? s.image + "-1080" : s.image || "front-1080"}.webp`
            }
            alt={
              ["front", "side"].includes(s.image)
                ? "Campus architectural visualization"
                : "Illustrative activity image"
            }
            width="800"
            height="450"
            loading="lazy"
          />
          <figcaption>
            {["front", "side"].includes(s.image)
              ? "Campus architectural visualization"
              : "Illustrative activity image"}{" "}
            · {String(index + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </figcaption>
        </figure>
        <div
          className="service-description"
          id="care-detail"
          role="tabpanel"
          aria-labelledby={`care-${index}`}
          tabIndex={0}
        >
          <p className="eyebrow">{s.title}</p>
          <h3>{s.subtitle}</h3>
          <p>{index === 4 ? settings.lunchPolicy : s.description}</p>
          <a href={enquiryFormHref} className="text-link">
            Enquire about {s.title.toLowerCase()} →
          </a>
        </div>
      </div>
      <div className="section-foot">
        <span>Services planned for academic year {settings.academicYear}.</span>
        <span>
          School hours <strong>{settings.schoolHours}</strong>
        </span>
      </div>
    </>
  );
}
export function FAQs({
  faqs,
  full = false,
}: {
  faqs: Snapshot["faqs"];
  full?: boolean;
}) {
  const [category, setCategory] = useState("All questions"),
    [search, setSearch] = useState("");
  const filtered = faqs.filter(
    (f) =>
      (category === "All questions" || f.category === category) &&
      `${f.question} ${f.answer}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="faq">
      <div className="category-tabs" aria-label="FAQ categories">
        {["All questions", "Admissions", "Academics", "Campus & services"].map(
          (c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ),
        )}
      </div>
      {full && (
        <label>
          Search questions
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            type="search"
          />
        </label>
      )}
      {(full ? filtered : filtered.slice(0, 8)).map((f, i) => (
        <details key={f.id} open={i === 0 || undefined}>
          <summary>{f.question}</summary>
          <p>{f.answer}</p>
        </details>
      ))}
      {!filtered.length && <p>No matching questions.</p>}
      {!full && (
        <Link prefetch={false} className="text-link" href="/faq">
          View all frequently asked questions →
        </Link>
      )}
    </div>
  );
}
export function ContactActions({
  settings = defaults,
}: {
  settings?: Snapshot["settings"];
}) {
  return (
    <div className="contact-actions">
      {settings.contactVerified && settings.phone && (
        <Link
          prefetch={false}
          className="button outline"
          href={`tel:${settings.phone}`}
        >
          {settings.phone}
        </Link>
      )}
      {settings.contactVerified && settings.whatsapp && (
        <Link
          prefetch={false}
          className="button whatsapp"
          href={`https://wa.me/${settings.whatsapp}`}
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp Admissions
        </Link>
      )}
      {settings.contactVerified && settings.mapUrl && (
        <Link
          prefetch={false}
          className="button outline"
          href={settings.mapUrl}
          target="_blank"
          rel="noreferrer"
        >
          Get Directions ↗
        </Link>
      )}
      {settings.contactVerified && settings.email && (
        <Link prefetch={false} href={`mailto:${settings.email}`}>
          {settings.email}
        </Link>
      )}
    </div>
  );
}
export function EnquiryForm({
  settings,
  preview = false,
}: {
  settings: Snapshot["settings"];
  preview?: boolean;
}) {
  const [busy, setBusy] = useState(false),
    [result, setResult] = useState(""),
    [reference, setReference] = useState<string | null>(null),
    [errors, setErrors] = useState<Record<string, string[]>>({}),
    [startedAt] = useState(() => Date.now()),
    [key, setKey] = useState("");
  const submitButton = useRef<HTMLButtonElement>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if (preview) {
      setResult("Enquiry submission is disabled in draft preview.");
      return;
    }
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const idempotencyKey = key || crypto.randomUUID();
    setKey(idempotencyKey);
    setBusy(true);
    setResult("");
    setErrors({});
    const attribution: Record<string, string> = {};
    new URLSearchParams(location.search).forEach((v, k) => {
      if (
        [
          "utm_source",
          "utm_medium",
          "utm_campaign",
          "utm_content",
          "utm_term",
        ].includes(k)
      )
        attribution[k] = v.slice(0, 250);
    });
    attribution.landingPage = location.pathname;
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          consent: fields.consent === "on",
          classRequested: Number(fields.classRequested),
          startedAt,
          elapsedMs: Math.min(86400000, Math.max(0, Date.now() - startedAt)),
          idempotencyKey,
          attribution,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await response.json().catch(() => null);
      if (
        !response.ok ||
        typeof data?.reference !== "string" ||
        !data.reference.trim()
      ) {
        setErrors(data?.fields || {});
        setResult(
          data?.error ||
            "Online registration is temporarily unavailable. Please try again later.",
        );
      } else {
        setReference(data.reference);
        setResult(
          `Your enquiry has been received. Reference: ${data.reference}`,
        );
        form.reset();
        setKey("");
      }
    } catch {
      setResult(
        "Online registration is temporarily unavailable. Your enquiry has not been confirmed. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <form
        id="enquiry-form"
        className="enquiry-form"
        tabIndex={-1}
        onSubmit={submit}
        method="post"
        action="/api/enquiries"
      >
        <h3>Admission Enquiry</h3>
        <p>
          Share a few details and our admissions team will get in touch with
          you.
        </p>
        <div className="form-grid">
          {[
            ["parentName", "Parent’s Name", true],
            ["mobile", "Mobile Number", true],
            ["childName", "Child’s Name (optional)", false],
          ].map(([name, label, required]) => (
            <label key={String(name)}>
              {label}
              {required && " *"}
              <input
                name={String(name)}
                required={Boolean(required)}
                maxLength={name === "mobile" ? 18 : 100}
                type={name === "mobile" ? "tel" : "text"}
                autoComplete={
                  name === "mobile"
                    ? "tel"
                    : name === "parentName"
                      ? "name"
                      : "off"
                }
                aria-invalid={Boolean(errors[String(name)])}
              />
              {errors[String(name)] && (
                <small className="error">{errors[String(name)][0]}</small>
              )}
            </label>
          ))}
          <label>
            Seeking Admission For *
            <select name="classRequested" required defaultValue="">
              <option value="" disabled>
                Select class (1–7)
              </option>
              {settings.availableClasses
                .filter((n) => n >= 1 && n <= 7)
                .map((n) => (
                  <option key={n} value={n}>
                    Class {n}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Child’s age group (optional)
            <select name="ageGroup" defaultValue="">
              <option value="">Not shared</option>
              {childAgeGroups
                .filter((age) => !age.startsWith("Under"))
                .map((age) => (
                  <option key={age}>{age}</option>
                ))}
            </select>
          </label>
          <label>
            Current School (optional)
            <input name="currentSchool" maxLength={150} />
          </label>
          <label>
            Residential Area / Locality *
            <input
              name="residentialArea"
              required
              maxLength={150}
              autoComplete="address-level3"
              aria-invalid={Boolean(errors.residentialArea)}
              aria-describedby={
                errors.residentialArea ? "locality-error" : undefined
              }
            />
            {errors.residentialArea && (
              <small id="locality-error" className="error">
                {errors.residentialArea[0]}
              </small>
            )}
          </label>
        </div>
        <label>
          Questions / Requirements (optional)
          <textarea name="questions" rows={3} maxLength={1500} />
        </label>
        <div className="honeypot" aria-hidden="true">
          <label>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <label className="consent">
          <input type="checkbox" name="consent" required />
          <span>
            I agree to be contacted regarding this enquiry and have read the{" "}
            <Link prefetch={false} href="/privacy-policy">
              privacy policy
            </Link>
            . *
          </span>
        </label>
        <button ref={submitButton} className="button" disabled={busy}>
          {busy ? "Saving enquiry…" : "Register Interest"}{" "}
          <ArrowRight size={16} />
        </button>
        <ContactActions settings={settings} />
        <p className="form-feedback" role="status">
          {result}
        </p>
      </form>
      {reference && (
        <SubmissionConfirmation
          school="international"
          reference={reference}
          logo={
            <SiteImage
              src="/images/campus/logo.webp"
              width="78"
              height="78"
              alt="SRA International School"
            />
          }
          onDismiss={() => {
            setReference(null);
            submitButton.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
