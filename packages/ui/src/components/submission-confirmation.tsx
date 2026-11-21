"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import "../styles/submission-confirmation.css";

export function SubmissionConfirmation({
  logo,
  reference,
  visit = false,
  school,
  onDismiss,
}: {
  logo: ReactNode;
  reference: string;
  visit?: boolean;
  school: "international" | "littlebuds";
  onDismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const description = useId();

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="sra-confirmation"
      data-school={school}
      aria-labelledby={heading}
      aria-describedby={description}
      onClose={onDismiss}
    >
      <div className="sra-confirmation-logo">{logo}</div>
      <h2 id={heading}>
        {visit ? "Campus visit request received" : "Enquiry received"}
      </h2>
      <div id={description}>
        <p>Thank you for taking the time to reach out to us.</p>
        <p>
          Our admissions team will be in touch within{" "}
          <strong>48 business hours</strong>
          {visit ? " to discuss your visit." : "."}
        </p>
      </div>
      <p className="sra-confirmation-reference">
        Reference <strong>{reference}</strong>
      </p>
      <form method="dialog">
        <button type="submit">Done</button>
      </form>
    </dialog>
  );
}
