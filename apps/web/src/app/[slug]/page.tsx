import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { publishedSchool } from "../published";
import {
  facilities,
  stages,
  approach,
  PUBLIC_ORIGIN,
} from "@sra/platform/content";
import {
  Header,
  Gallery,
  Activities,
  EnquiryForm,
  FAQs,
} from "../../components/interactive";
import { Footer, ContactCard } from "../../components/homepage";
import { SiteImage } from "../../components/site-image";
import { ArrowUpRight, BookOpen, MapPin } from "lucide-react";
const pages: Record<string, [string, string]> = {
  about: [
    "About SRA International School",
    "SRA International School is a planned primary and middle school in Sengathurai, Sulur, Coimbatore. It is preparing to open in 2027–28 with Classes 1–7.",
  ],
  academics: [
    "Strong foundations for Classes 1–7",
    "Learn about the planned CBSE curriculum, teaching approach and assessment at SRA International School.",
  ],
  campus: [
    "Campus & Facilities",
    "Explore the planned 2.57-acre academic campus and separate 2.4-acre sports grounds.",
  ],
  "student-life": [
    "Sports & Student Life",
    "Planned activities, compulsory paid lunch and a balanced school day.",
  ],
  admissions: [
    "Admission enquiries 2027–28",
    "Understand the enquiry process for Classes 1–7 at SRA International School.",
  ],
  "admission-enquiry": [
    "Register your interest",
    "Send an admission enquiry for Classes 1–7 in the opening academic year 2027–28.",
  ],
  contact: [
    "Contact & Directions",
    "Find the campus address and request an admissions consultation.",
  ],
  faq: [
    "Frequently asked questions",
    "Factual answers about opening, curriculum, school hours, lunch and planned services.",
  ],
  "privacy-policy": [
    "Privacy Policy",
    "How SRA International School handles admission enquiry information.",
  ],
};
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = Object.hasOwn(pages, slug) ? pages[slug] : undefined;
  if (!page) return {};
  return {
    title: page[0],
    description: page[1],
    alternates: { canonical: `${PUBLIC_ORIGIN}/${slug}` },
    openGraph: {
      title: page[0],
      description: page[1],
      url: `${PUBLIC_ORIGIN}/${slug}`,
      images: ["/images/campus/front-1440.webp"],
    },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = Object.hasOwn(pages, slug) ? pages[slug] : undefined;
  if (!page) notFound();
  const [data, requestHeaders] = await Promise.all([
    publishedSchool(),
    headers(),
  ]);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${PUBLIC_ORIGIN}/${slug}#page`,
        url: `${PUBLIC_ORIGIN}/${slug}`,
        name: page[0],
        description: page[1],
        about: { "@id": PUBLIC_ORIGIN + "/#school" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: PUBLIC_ORIGIN,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: page[0],
            item: `${PUBLIC_ORIGIN}/${slug}`,
          },
        ],
      },
      ...(slug === "faq"
        ? [
            {
              "@type": "FAQPage",
              mainEntity: data.faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            },
          ]
        : []),
    ],
  };
  return (
    <>
      <script
        nonce={requestHeaders.get("x-nonce") ?? undefined}
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      <main id="main-content" className={`interior-page interior-${slug}`}>
        <header className="interior-intro">
          <div className="interior-container">
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link prefetch={false} href="/">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page[0]}</span>
            </nav>
            <h1>{page[0]}</h1>
            <p>{page[1]}</p>
          </div>
        </header>
        <div className="interior-container interior-body">
          {slug === "about" && (
            <>
              <section className="interior-split">
                <div className="interior-prose">
                  <h2>Success Through Endeavour</h2>
                  <p>
                    Our educational approach combines structured classroom
                    teaching with modern educational resources. A maximum class
                    strength of 30 supports individual attention.
                  </p>
                  <h2>Our long-term vision</h2>
                  <p>
                    Beginning with Classes 1–7 in {data.settings.academicYear},
                    the school plans progressive expansion up to Class 12,
                    subject to applicable approvals and institutional
                    development.
                  </p>
                </div>
                <figure className="interior-campus-photo">
                  <SiteImage
                    src="/images/campus/front-1080.webp"
                    alt="Architectural visualization of the upcoming SRA International School campus"
                    width={1080}
                    height={608}
                  />
                  <figcaption>
                    Architectural visualization · Campus under development
                  </figcaption>
                </figure>
              </section>
              <section>
                <h2>Our values</h2>
                <div className="interior-grid">
                  <article className="interior-card">
                    <h3>Academic excellence</h3>
                    <p>Build strong conceptual foundations.</p>
                  </article>
                  <article className="interior-card">
                    <h3>Character and values</h3>
                    <p>Practise responsibility and respect.</p>
                  </article>
                  <article className="interior-card">
                    <h3>Holistic development</h3>
                    <p>Grow through learning, creativity and play.</p>
                  </article>
                </div>
              </section>
            </>
          )}
          {slug === "academics" && (
            <>
              <div className="interior-note">
                <BookOpen aria-hidden="true" size={20} />
                <p>
                  <strong>Planned CBSE curriculum.</strong> Affiliation
                  application in progress.
                </p>
              </div>
              <section>
                <h2>Learning stages</h2>
                <div className="interior-grid">
                  {(
                    data.sections.find((s) => s.id === "academics")?.items ||
                    stages
                  ).map((s) => (
                    <article key={s.title} className="interior-card">
                      <p className="eyebrow">{s.subtitle}</p>
                      <h3>{s.title}</h3>
                      <p>{s.description}</p>
                    </article>
                  ))}
                </div>
              </section>
              <section className="interior-prose">
                <h2>Teaching and assessment</h2>
                <ul className="interior-feature-list">
                  {(
                    data.sections
                      .find((s) => s.id === "academics")
                      ?.features?.map((f) => f.title) || approach
                  ).map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
                <p>
                  Assessment will combine examinations, regular assessments,
                  assignments, projects and classroom activities. Specific
                  subjects, textbooks and language policies will be published
                  when confirmed.
                </p>
              </section>
            </>
          )}
          {slug === "campus" && (
            <>
              <Gallery />
              <div className="interior-note">
                <MapPin aria-hidden="true" size={20} />
                <p>
                  The 2.57-acre academic campus and the 2.4-acre dedicated
                  sports grounds are a few metres apart.
                </p>
              </div>
              <section className="interior-prose">
                <h2>Planned facilities</h2>
                <ul className="interior-feature-list">
                  {(
                    data.sections
                      .find((s) => s.id === "campus")
                      ?.features?.map((f) => f.title) || facilities
                  ).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <p>
                  Facilities remain planned until operational. Campus visits
                  require confirmation while construction is in progress.
                </p>
              </section>
            </>
          )}
          {slug === "student-life" && (
            <>
              <Activities
                items={
                  data.sections.find((s) => s.id === "student-life")?.items
                }
              />
              <section className="interior-prose">
                <h2>A balanced school day</h2>
                <p>
                  Regular school hours are {data.settings.schoolHours}.
                  Intermediate timings below are proposed and may change before
                  opening.
                </p>
                <ul className="interior-schedule">
                  {data.schedule.map((s) => (
                    <li key={s.title}>
                      <strong>{s.title}</strong>
                      <span>{s.time}</span>
                    </li>
                  ))}
                </ul>
                <p>{data.settings.lunchPolicy}</p>
                <p>
                  After-school opportunities are planned. Specific timings and
                  availability will be confirmed separately.
                </p>
              </section>
            </>
          )}
          {slug === "admissions" && (
            <section className="interior-prose">
              <h2>One welcoming enquiry process</h2>
              <p>
                Families from all schools may enquire for Classes 1–7.
                Registering interest does not reserve a place or confirm
                admission.
              </p>
              <ol className="interior-steps">
                <li>Submit your parent contact details and requested class.</li>
                <li>Our admissions team will discuss your requirements.</li>
                <li>Arrange a consultation if available.</li>
                <li>
                  Receive confirmed information about formal admissions and next
                  steps.
                </li>
              </ol>
              <p>
                Fees are shared through the admissions team. Child name and
                current school are optional at the initial enquiry stage. Do not
                submit identity documents or medical information here.
              </p>
              <Link
                prefetch={false}
                className="button"
                href="/admission-enquiry"
              >
                Register interest <ArrowUpRight aria-hidden="true" size={17} />
              </Link>
            </section>
          )}
          {slug === "admission-enquiry" && (
            <div className="interior-split">
              <EnquiryForm settings={data.settings} />
              <ContactCard data={data} enquiryLink={false} />
            </div>
          )}
          {slug === "faq" && <FAQs faqs={data.faqs} full />}
          {slug === "contact" && (
            <div className="interior-split">
              <ContactCard data={data} />
              <figure className="interior-campus-photo">
                <SiteImage
                  src="/images/campus/front-1080.webp"
                  alt="Architectural visualization of the SRA International School campus entrance"
                  width={1080}
                  height={608}
                />
                <figcaption>
                  Architectural visualization · Campus under development
                </figcaption>
              </figure>
            </div>
          )}
          {slug === "privacy-policy" && (
            <article className="interior-prose">
              <h2>Information we collect</h2>
              <p>
                We collect your name, mobile number, requested class, consent
                and any optional information you provide about your child,
                current school, residential area and questions. Please do not
                submit sensitive documents or medical details.
              </p>
              <h2>Purpose and access</h2>
              <p>
                Information is used to respond to your enquiry, arrange
                confirmed consultations and manage admissions follow-ups. Access
                is limited to authorized staff. Names, phone numbers and private
                notes are not sent to ordinary analytics services.
              </p>
              <p>
                Authorized staff use grouped class enquiry counts to decide
                which admissions guidance needs more detail. The records and
                counts stay in the private admin panel.
              </p>
              <h2>Storage and retention</h2>
              <p>
                Enquiries are confirmed only after successful storage. Records
                may be archived or deleted under the school’s retention
                procedures. The final retention period and privacy contact must
                be confirmed before public launch.
              </p>
              <h2>Your choices</h2>
              <p>
                You can request correction, withdrawal of contact consent or
                deletion through the school’s verified contact channels when
                published. Until those channels are verified, this platform
                should remain in pre-launch mode.
              </p>
              <h2>Cookies and measurement</h2>
              <p>
                The public enquiry form does not save personal information in
                browser storage. Administrator sessions use secure cookies.
                Marketing integrations remain disabled unless configured and
                appropriate consent handling has been approved.
              </p>
              <p>
                This pre-launch notice requires review by school management and
                qualified Indian privacy counsel before collecting production
                enquiries.
              </p>
            </article>
          )}
        </div>
      </main>
      <Footer data={data} />
    </>
  );
}
