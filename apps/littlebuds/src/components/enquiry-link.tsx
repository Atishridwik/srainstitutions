"use client";
import type { ReactNode } from "react";

export default function EnquiryLink({ children, className, program, visit = false }: { children: ReactNode; className?: string; program?: string; visit?: boolean }) {
  return <a href="#enquiry-form" className={className} onClick={() => window.dispatchEvent(new CustomEvent("school-enquiry", { detail: { program, visit } }))}>{children}</a>;
}
