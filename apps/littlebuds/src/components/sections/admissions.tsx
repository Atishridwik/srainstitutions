"use client";
import Link from "next/link";
import { useState, useEffect, useRef, type FormEvent } from "react";
import { SectionHeading, TextLink, WhatsAppLink } from "../school-ui";
import { littleBudsGrades } from "@sra/platform/validation";
import { SubmissionConfirmation } from "@sra/ui/components/submission-confirmation";
import { ManagedImage } from "../media/managed-image";
import { logoDisplay } from "@/lib/site";
export default function AdmissionsSection() {
  const [visit, setVisit] = useState(false),
    [program, setProgram] = useState(""),
    [busy, setBusy] = useState(false),
    [feedback, setFeedback] = useState<{
      text: string;
      error?: boolean;
    } | null>(null),
    [startedAt] = useState(() => Date.now());
  const [receipt, setReceipt] = useState<{
    reference: string;
    visit: boolean;
  } | null>(null);
  const submitButton = useRef<HTMLButtonElement>(null);
  const lastSubmission = useRef<{ details: string; key: string } | null>(null);
  const submitting = useRef(false);
  useEffect(() => {
    const select = (event: Event) => {
      if (submitting.current) return;
      const detail = (
        event as CustomEvent<{ visit?: boolean; program?: string }>
      ).detail;
      setVisit(Boolean(detail.visit));
      if (detail.program)
        setProgram(
          littleBudsGrades.find((grade) => grade === detail.program) || "",
        );
      setFeedback(null);
    };
    window.addEventListener("school-enquiry", select);
    return () => window.removeEventListener("school-enquiry", select);
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const residentialArea = String(fields.residentialArea || "").trim();
    if (!residentialArea) {
      setFeedback({ text: "Enter your area or locality.", error: true });
      form.querySelector<HTMLInputElement>("[name=residentialArea]")?.focus();
      return;
    }
    const details = {
      ...fields,
      residentialArea,
      program,
      type: visit ? "visit" : "admission",
      consent: fields.consent === "on",
    };
    const identity = JSON.stringify(details);
    const idempotencyKey =
      lastSubmission.current?.details === identity
        ? lastSubmission.current.key
        : crypto.randomUUID();
    lastSubmission.current = { details: identity, key: idempotencyKey };
    submitting.current = true;
    setBusy(true);
    setFeedback(null);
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
          ...details,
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
        setFeedback({
          text:
            data?.fields?.mobile?.[0] ||
            data?.fields?.residentialArea?.[0] ||
            data?.error ||
            "The request could not be confirmed. Please try again.",
          error: true,
        });
        return;
      }
      setFeedback({
        text: `Your ${visit ? "campus visit request" : "enquiry"} has been received. Reference: ${data.reference}`,
      });
      setReceipt({ reference: data.reference, visit });
      lastSubmission.current = null;
      form.reset();
      setProgram("");
    } catch {
      setFeedback({
        text: "The request could not be confirmed. Please try again.",
        error: true,
      });
    } finally {
      submitting.current = false;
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
        <div className="enquiry-panel" id="enquiry-form">
          <h3>{visit ? "Request a campus visit" : "Start an enquiry"}</h3>
          <div className="enquiry-tabs" role="group" aria-label="Enquiry type">
            <button
              type="button"
              className={!visit ? "is-selected" : ""}
              aria-pressed={!visit}
              disabled={busy}
              onClick={() => {
                if (visit) {
                  setVisit(false);
                  setFeedback(null);
                }
              }}
            >
              Admission Enquiry
            </button>
            <button
              type="button"
              className={visit ? "is-selected" : ""}
              aria-pressed={visit}
              disabled={busy}
              onClick={() => {
                if (!visit) {
                  setVisit(true);
                  setFeedback(null);
                }
              }}
            >
              Campus Visit
            </button>
          </div>
          <form
            method="post"
            action="/api/enquiries"
            onSubmit={submit}
            aria-busy={busy}
          >
            <fieldset className="enquiry-form-fields" disabled={busy}>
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
              <label className="form-field">
                Area / Locality *
                <input
                  name="residentialArea"
                  required
                  maxLength={150}
                  autoComplete="address-level3"
                />
              </label>
              <label className="form-field enquiry-wide-field">
                {visit
                  ? "Visit preferences (optional)"
                  : "Your question (optional)"}
                <textarea name="questions" maxLength={1500} rows={3} />
              </label>
              <div className="honeypot" aria-hidden="true">
                <label>
                  Website
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <label className="consent-label">
                <input type="checkbox" name="consent" required />
                <span>
                  I agree to be contacted about this{" "}
                  {visit ? "campus visit request" : "enquiry"} and have read the{" "}
                  <Link href="/privacy-policy">privacy policy</Link>.
                </span>
              </label>
            </fieldset>
            <button
              ref={submitButton}
              className="button button-blue"
              disabled={busy}
            >
              {busy
                ? "Submitting…"
                : visit
                  ? "Request campus visit"
                  : "Register interest"}
            </button>
            <p
              role="status"
              className={`form-feedback${feedback?.error ? " is-error" : ""}`}
            >
              {feedback?.text}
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
      {receipt && (
        <SubmissionConfirmation
          school="littlebuds"
          reference={receipt.reference}
          visit={receipt.visit}
          logo={
            <ManagedImage
              id="school-logo"
              desktop={logoDisplay}
              mobile={logoDisplay}
              width={78}
              height={78}
              alt="SRA Little Buds Academy"
              eager
            />
          }
          onDismiss={() => {
            setReceipt(null);
            submitButton.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </section>
  );
}
