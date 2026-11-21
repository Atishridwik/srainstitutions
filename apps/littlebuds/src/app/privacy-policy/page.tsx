import Link from "next/link";
import { schoolPageMetadata } from "@/lib/seo";

export const metadata = schoolPageMetadata(
  "/privacy-policy",
  "Privacy Policy | SRA Little Buds Academy",
  "How SRA Little Buds Academy handles admissions enquiries and requests about personal information.",
  false,
);
export default function Privacy() {
  return (
    <main className="privacy-content">
      <h1>Privacy Policy</h1>
      <p>
        SRA Little Buds Academy collects parent contact details, locality and the
        selected programme so authorized school staff can respond to enquiries
        and visit requests. Child age information is optional. Do not submit identity
        documents, financial information or medical records through this form.
      </p>
      <p>
        Contact details are stored in the school’s restricted admissions system.
        Staff accounts require approval, and school access is limited by role.
        Enquiry information is not sent to ordinary analytics services.
      </p>
      <p>
        Authorized school staff use grouped programme enquiry counts to decide
        which admissions guidance needs more detail. Enquiry records and these
        counts stay in the private admin panel.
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
