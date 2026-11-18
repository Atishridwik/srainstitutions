import Link from "next/link";
export default function Privacy() {
  return (
    <main className="privacy-content">
      <h1>Privacy Policy</h1>
      <p>
        SRA Little Buds Academy collects the parent contact details and enquiry
        information you choose to provide so authorized school staff can
        respond. Child age information is optional. Do not submit identity
        documents, financial information or medical records through this form.
      </p>
      <p>
        Contact details are stored in the school’s restricted admissions system.
        Staff accounts require approval, and school access is limited by role.
        Enquiry information is not sent to ordinary analytics services.
      </p>
      <p>
        To request correction or deletion, contact the school using the contact
        options on the homepage. The school will verify the request before
        changing records.
      </p>
      <p>
        This policy requires the school’s final legal and retention-policy
        review before public launch.
      </p>
      <Link href="/">Return to SRA Little Buds Academy</Link>
    </main>
  );
}
