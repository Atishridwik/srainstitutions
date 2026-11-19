"use client";
import Link from "next/link";
import { useState, useEffect, type FormEvent } from "react";
import { SectionHeading, TextLink, WhatsAppLink } from "../school-ui";
import { littleBudsGrades } from "@sra/platform/validation";
export default function AdmissionsSection() {
  const [visit, setVisit] = useState(false),
    [program, setProgram] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [startedAt] = useState(() => Date.now()),
    [key, setKey] = useState("");
  useEffect(() => {
    const select = (event: Event) => {
      const detail = (
        event as CustomEvent<{ visit?: boolean; program?: string }>
      ).detail;
      setVisit(Boolean(detail.visit));
      if (detail.program) setProgram(littleBudsGrades.find((grade) => grade === detail.program) || "");
    };
    window.addEventListener("school-enquiry", select);
    return () => window.removeEventListener("school-enquiry", select);
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const idempotencyKey = key || crypto.randomUUID();
    setKey(idempotencyKey);
    const attribution: Record<string, string> = {
      landingPage: location.pathname,
    };
    for (const [name, value] of new URLSearchParams(location.search))
      if (
        [
          "utm_source",
          "utm_medium",
          "utm_campaign",
          "utm_content",
          "utm_term",
        ].includes(name)
      )
        attribution[name] = value.slice(0, 250);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          program,
          type: visit ? "visit" : "admission",
          consent: fields.consent === "on",
          startedAt,
          elapsedMs: Math.min(86400000, Math.max(0, Date.now() - startedAt)),
          idempotencyKey,
          attribution,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          data.error || "Online enquiries are temporarily unavailable.",
        );
      setMessage(
        "Your enquiry has been received. Reference: " + data.reference,
      );
      setKey("");
      form.reset();
      setProgram("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Your enquiry has not been confirmed. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      id="admissions"
      className="school-section admissions-section decorated-section"
    >
      <SectionHeading
        eyebrow="Admissions at Little Buds"
        title="A simple start to something wonderful."
      />
      <div className="admissions-grid">
        <div className="admissions-steps">
          <h3>Here’s how it works</h3>
          <ol>
            {[
              [
                "Talk to our team",
                "Ask about programmes and admission enquiries.",
              ],
              ["Visit and meet us", "Request a visit to meet our staff."],
              [
                "Eligibility & interaction",
                "Discuss age eligibility and the next steps.",
              ],
            ].map(([title, description], i) => (
              <li key={title}>
                <span className="step-number">0{i + 1}</span>
                <div>
                  <h4>{title}</h4>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <WhatsAppLink />
        </div>
        <div className="enquiry-panel">
          <h3>Start an enquiry</h3>
          <div className="enquiry-tabs" role="group" aria-label="Enquiry type">
            <button
              type="button"
              className={!visit ? "is-selected" : ""}
              aria-pressed={!visit}
              onClick={() => setVisit(false)}
            >
              Admission Enquiry
            </button>
            <button
              type="button"
              className={visit ? "is-selected" : ""}
              aria-pressed={visit}
              onClick={() => setVisit(true)}
            >
              Campus Visit
            </button>
          </div>
          <form method="post" action="/api/enquiries" onSubmit={submit}>
            <label className="form-field">
              Parent / Guardian name *
              <input
                name="parentName"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
              />
            </label>
            <label className="form-field">
              Mobile number *
              <input
                name="mobile"
                type="tel"
                required
                maxLength={18}
                autoComplete="tel"
              />
            </label>
            <div className="enquiry-field-row">
              <label className="form-field">
                Interested programme *
                <select
                  required
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                >
                  <option value="" disabled>
                    Select programme
                  </option>
                  {littleBudsGrades.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                Child’s age group (optional)
                <select name="ageGroup" defaultValue="Not shared">
                  <option>Not shared</option>
                  {[
                    "Under 2",
                    "2 years",
                    "3 years",
                    "4 years",
                    "5 years",
                    "6 years or older",
                  ].map((age) => (
                    <option key={age}>{age}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="form-field">
              Area / Locality
              <input
                name="residentialArea"
                maxLength={150}
                autoComplete="address-level2"
              />
            </label>
            <label className="form-field">
              Your question (optional)
              <textarea name="questions" maxLength={1500} rows={3} />
            </label>
            <div className="honeypot" aria-hidden="true">
              <label>
                Website
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <label className="consent-label">
              <input type="checkbox" name="consent" required /> I agree to be
              contacted about this enquiry and have read the{" "}
              <Link href="/privacy-policy">privacy policy</Link>.
            </label>
            <button className="button button-blue" disabled={busy}>
              {busy ? "Submitting…" : "Register interest"}
            </button>
            <p role="status" className="form-feedback">
              {message}
            </p>
          </form>
        </div>
      </div>
      <div className="admission-footnote">
        <p>
          An enquiry or visit request does not confirm admission or an
          appointment.
        </p>
        <TextLink href="#contact">Admission FAQs</TextLink>
      </div>
    </section>
  );
}
