import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Sprout } from "lucide-react";
import EnquiryLink from "./enquiry-link";
import { ManagedImage } from "./media/managed-image";
import { findMediaSlot } from "@/lib/media/catalog";
import { school } from "@/lib/site";

export const PHONE = school.phone;
export const WHATSAPP = school.whatsapp;
export const DIRECTIONS = school.directions;

export function WhatsAppIcon({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M27 15.5a11.5 11.5 0 0 1-17 10.1L4 27l1.5-5.7A11.5 11.5 0 1 1 27 15.5Z" stroke="currentColor" strokeWidth="2"/><path d="m11 9 2 4-1.5 1.5c1.3 2.7 3.1 4.3 5.8 5.4l1.4-1.8 4 1.8c-.4 2.5-2 3.4-4.4 2.8-5.1-1.3-9.9-6-10.2-10.1C8 10.4 9.3 9 11 9Z" fill="currentColor"/></svg>;
}

export function WhatsAppLink({ children = "Chat on WhatsApp", className = "", message = "Hello SRA Little Buds Academy! I would like to know more about your school." }: { children?: ReactNode; className?: string; message?: string }) {
  return <a className={`button button-navy ${className}`} href={message ? `${WHATSAPP}?text=${encodeURIComponent(message)}` : WHATSAPP} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />{children}</a>;
}

export function Logo({ href = "/#home" }: { href?: string }) {
  return <a href={href} className="school-logo" aria-label="SRA Little Buds Academy home"><ManagedImage id="school-logo" desktop="/images/logo.jpeg" mobile="/images/logo.jpeg" width={1080} height={1080} alt="SRA Little Buds Academy — Success through endeavour" eager /></a>;
}

export function Dots() {
  return <span className="brand-dots" aria-hidden="true"><i /><i /><i /><i /></span>;
}

export function SectionHeading({ eyebrow, title, description, sprout = false, className = "", children }: { eyebrow: string; title: ReactNode; description?: string; sprout?: boolean; className?: string; children?: ReactNode }) {
  return <div className={`section-heading ${className}`}><div className="heading-copy"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>{description && <p className="section-description">{description}</p>}{children}<div className="heading-decoration">{sprout && <Sprout className="sprout" strokeWidth={.8} aria-hidden="true" />}<Dots /></div></div>;
}

export function NumberBadge({ number }: { number: number }) {
  return <span className="number-badge">{String(number).padStart(2, "0")}</span>;
}

export function TextLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return <a className={`text-link ${className}`} href={href}>{children}<ArrowUpRight aria-hidden="true" /></a>;
}

export function Callout({ children, label, href, visit = false, light = false }: { children: ReactNode; label: string; href?: string; visit?: boolean; light?: boolean }) {
  const cls = "button button-sky";
  const content = <>{label}<ArrowRight aria-hidden="true" /></>;
  return <div className={`section-callout ${light ? "callout-light" : ""}`}><p>{children}</p>{visit ? <EnquiryLink visit className={cls}>{content}</EnquiryLink> : <a className={cls} href={href} {...(href?.startsWith("https:") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{content}</a>}</div>;
}

export type Crop = readonly [x: number, y: number, width: number, height: number];

// Individually extracted photo assets, never whole reference-page backgrounds.
// Each portrait source preserves the art direction in its supplied reference.
export function ReferencePhoto({ section, desktop, mobile = desktop, alt, className = "", eager = false, useDesktopOnMobile = false }: { section: number; desktop: Crop; mobile?: Crop; alt: string; className?: string; eager?: boolean; useDesktopOnMobile?: boolean }) {
  const mobileCrop = useDesktopOnMobile ? desktop : mobile;
  const path = (kind: string, crop: Crop) => `/images/school/s${section}-${kind}-${crop.join("-")}.webp`;
  const desktopPath = path("d", desktop);
  return <div className={`reference-photo ${className}`} data-photo={findMediaSlot(desktopPath)?.id}><ManagedImage id={findMediaSlot(desktopPath)?.id || desktopPath} desktop={desktopPath} mobile={path(useDesktopOnMobile ? "d" : "m", mobileCrop)} width={desktop[2]} height={desktop[3]} alt={alt} eager={eager} /></div>;
}
