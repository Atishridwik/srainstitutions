import { SiteImage } from "./site-image";
import Link from "next/link";
import {
  BookOpen,
  Users,
  Building2,
  Activity,
  Sprout,
  Monitor,
  FlaskConical,
  ClipboardCheck,
  Lightbulb,
  Shield,
  Clock,
} from "lucide-react";
import {
  approach,
  whyFeatures,
  visionMilestones,
  coreValues,
  type Snapshot,
  type Section,
} from "@sra/platform/content";
import {
  Header,
  Gallery,
  Stages,
  Activities,
  Care,
  FAQs,
  EnquiryForm,
  ContactActions,
} from "./interactive";
import PublishedItems from "./published-items";
export function Heading({ section }: { section: Section }) {
  return (
    <div className="heading">
      <p className="eyebrow">{section.eyebrow}</p>
      <h2>
        {section.title
          .split("\n")
          .map((line, i) =>
            i ? <em key={line}>{line}</em> : <span key={line}>{line}</span>,
          )}
      </h2>
      <p>{section.body}</p>
    </div>
  );
}
export function CampusPhoto({
  src = "/images/campus/front-1080.webp",
  alt = "Architectural visualization of the upcoming campus",
}: {
  src?: string;
  alt?: string;
}) {
  return (
    <figure className="campus-photo">
      <SiteImage src={src} alt={alt} width="1080" height="608" loading="lazy" />
      <figcaption>
        Architectural visualization · Campus under development
      </figcaption>
    </figure>
  );
}
export function Facts({ settings }: { settings: Snapshot["settings"] }) {
  return (
    <div className="facts">
      {[
        [BookOpen, "Classes 1–7", "Initial offering"],
        [
          Sprout,
          "Planned CBSE curriculum",
          "Affiliation application in progress",
        ],
        [Users, "30", "Maximum students per class"],
        [Building2, "2.57 Acres", "Academic campus"],
        [Activity, "2.4 Acres", "Separate sports grounds"],
      ].map(([Icon, title, sub], i) => {
        const Component = Icon as typeof BookOpen;
        return (
          <div key={i}>
            <Component />
            <span>
              <strong>{String(title)}</strong>
              <small>{String(sub)}</small>
            </span>
          </div>
        );
      })}
      <span className="sr-only">Regular hours {settings.schoolHours}</span>
    </div>
  );
}
export function Footer({ data }: { data: Snapshot }) {
  return (
    <footer className="footer">
      <div className="footer-top">
        <SiteImage
          src="/images/campus/logo.webp"
          width="100"
          height="100"
          alt="SRA International School official logo"
        />
        <p>
          Strong foundations for a future full of possibilities.
          <br />
          <small>Opening {data.settings.academicYear} · Classes 1–7</small>
        </p>
      </div>
      <div className="footer-links">
        <div>
          <strong>Explore</strong>
          <Link prefetch={false} href="/about">
            About the School
          </Link>
          <Link prefetch={false} href="/academics">
            Academics
          </Link>
          <Link prefetch={false} href="/campus">
            Campus & Facilities
          </Link>
          <Link prefetch={false} href="/student-life">
            Sports & Student Life
          </Link>
        </div>
        <div>
          <strong>For parents</strong>
          <Link prefetch={false} href="/admissions">
            Admission Enquiries
          </Link>
          <Link prefetch={false} href="/faq">
            Frequently asked questions
          </Link>
          <Link prefetch={false} href="/contact">
            Contact & Directions
          </Link>
          <Link prefetch={false} href="/privacy-policy">
            Privacy Policy
          </Link>
        </div>
        <div>
          <strong>SRA International School</strong>
          <p>{data.settings.address}</p>
          <p>{data.settings.schoolHours}</p>
        </div>
      </div>
      <div className="footer-bottom">
        <small>
          © {new Date().getFullYear()} SRA International School. All rights
          reserved.
        </small>
        <span>● ● ● ● &nbsp; {data.settings.tagline}</span>
        <small>Opening {data.settings.academicYear}</small>
      </div>
    </footer>
  );
}
export function ContactCard({ data, enquiryLink = true }: { data: Snapshot; enquiryLink?: boolean }) {
  return (
    <aside className="contact-card">
      <p className="eyebrow">
        Admission Enquiries {data.settings.academicYear}
      </p>
      <h3>Let’s connect.</h3>
      <p>
        Our admissions team is here to answer your questions and help you plan
        the next step.
      </p>
      <dl>
        <dt>Campus</dt>
        <dd>{data.settings.address}</dd>
        <dt>School hours</dt>
        <dd>{data.settings.schoolHours}</dd>
      </dl>
      <ContactActions settings={data.settings} />
      {enquiryLink && <Link prefetch={false} className="text-link" href="/admission-enquiry">
        Make an admission enquiry →
      </Link>}
      <small>Campus under development. Visits require confirmation.</small>
    </aside>
  );
}
export default function Homepage({
  data,
  preview = false,
}: {
  data: Snapshot;
  preview?: boolean;
}) {
  const s = (id: string) => data.sections.find((s) => s.id === id)!;
  const featureIcons = [Users, BookOpen, Building2, Activity, Sprout];
  return (
    <>
      <Header hero />
      <main id="main-content">
        <section id="home" className="hero">
          <SiteImage
            className="hero-image"
            src={s("home").image}
            srcSet={
              s("home").image.startsWith("/images/campus/front-")
                ? [480, 768, 1080, 1440, 1672]
                    .map((w) => `/images/campus/front-${w}.webp ${w}w`)
                    .join(",")
                : undefined
            }
            sizes="100vw"
            width="1672"
            height="941"
            alt={s("home").alt}
            fetchPriority="high"
          />
          <div className="hero-shade" />
          <div className="hero-copy">
            <p className="eyebrow">{s("home").eyebrow}</p>
            <h1>
              {s("home")
                .title.split("\n")
                .map((t, i) =>
                  i ? <em key={t}>{t}</em> : <span key={t}>{t}</span>,
                )}
            </h1>
            <p>{s("home").body}</p>
            <div className="actions">
              <Link
                prefetch={false}
                className="button light"
                href={s("home").buttonHref}
              >
                {s("home").buttonLabel} →
              </Link>
              <Link prefetch={false} href="#campus">
                Explore Our Campus →
              </Link>
            </div>
          </div>
          <Facts settings={data.settings} />
          <small className="hero-note">
            Architectural visualization of the upcoming school
          </small>
        </section>
        <section id="campus" className="section gallery-section">
          <Gallery title={s("campus").title} eyebrow={s("campus").eyebrow} />
          <PublishedItems items={data.resources["campus-gallery"]} />
        </section>
        <section id="why-sra" className="section why-section">
          <div className="why-copy">
            <Heading section={s("why-sra")} />
            <Link
              prefetch={false}
              className="button outline"
              href={s("why-sra").buttonHref}
            >
              {s("why-sra").buttonLabel} →
            </Link>
            <figure>
              <SiteImage
                src={s("why-sra").image}
                alt={s("why-sra").alt}
                width="992"
                height="466"
                loading="lazy"
              />
              <figcaption>Illustrative learning image</figcaption>
            </figure>
          </div>
          <div className="feature-list">
            {(s("why-sra").items || whyFeatures).map((feature, i) => {
              const Icon = featureIcons[i % featureIcons.length];
              return (
                <article key={feature.title}>
                  <span className={`icon-disc color-${i}`}>
                    <Icon />
                  </span>
                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <section id="academics" className="section academics-section">
          <div className="academic-top">
            <div className="academic-copy">
              <Heading section={s("academics")} />
              <div className="academic-labels">
                <span>
                  Classes <strong>1–7</strong>
                </span>
                <span>
                  Planned <strong>CBSE Curriculum</strong>
                  <small>Affiliation application in progress</small>
                </span>
              </div>
            </div>
            <figure>
              <SiteImage
                src={s("academics").image}
                alt={s("academics").alt}
                width="992"
                height="466"
                loading="lazy"
              />
              <figcaption>Illustrative classroom image</figcaption>
            </figure>
          </div>
          <Stages items={s("academics").items} />
          <PublishedItems items={data.resources.academics} />
          <div className="approach">
            <p className="eyebrow">Our academic approach</p>
            {(s("academics").features?.map((f) => f.title) || approach).map(
              (a, i) => {
                const Icon = [
                  BookOpen,
                  Monitor,
                  FlaskConical,
                  ClipboardCheck,
                  Lightbulb,
                  Users,
                ][i % 6];
                return (
                  <div key={a}>
                    <span className={`icon-disc color-${i}`}>
                      <Icon />
                    </span>
                    <strong>{a}</strong>
                  </div>
                );
              },
            )}
          </div>
        </section>
        <section id="student-life" className="section">
          <Heading section={s("student-life")} />
          <p className="sports-acreage">
            2.4 acres of dedicated sports grounds{" "}
            <small>Located separately nearby</small>
          </p>
          <Activities items={s("student-life").items} />
          <PublishedItems items={data.resources.activities} />
        </section>
        <section id="care" className="section compact">
          <Heading section={s("care")} />
          <Care settings={data.settings} items={s("care").items} />
        </section>
        <section id="vision" className="section compact">
          <div className="split">
            <div>
              <Heading section={s("vision")} />
              <p>
                Progressive expansion up to Class 12 is planned, subject to
                applicable approvals and institutional development.
              </p>
              <div className="vision-facts">
                <span>
                  <strong>{data.settings.academicYear}</strong>Opening
                </span>
                <span>
                  <strong>Classes 1–7</strong>Initial offering
                </span>
                <span>
                  <strong>Class 12</strong>Long-term vision
                </span>
              </div>
              <Link
                prefetch={false}
                className="button"
                href={s("vision").buttonHref}
              >
                {s("vision").buttonLabel} →
              </Link>
            </div>
            <CampusPhoto src={s("vision").image} />
          </div>
          <div className="vision-timeline">
            {(s("vision").items || visionMilestones).map((milestone, i) => (
              <article key={milestone.title}>
                <span>0{i + 1}</span>
                <h3>{milestone.title}</h3>
                <p>{milestone.description}</p>
              </article>
            ))}
          </div>
          <div className="values">
            {(s("vision").features || coreValues).map((v) => (
              <article key={v.title}>
                <Shield />
                <h3>{v.title}</h3>
                <p>{v.description}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="school-day" className="section day-section">
          <Heading section={s("school-day")} />
          <div className="day-journey">
            <figure className="day-student">
              <SiteImage
                src={s("school-day").image}
                alt={s("school-day").alt}
                width="540"
                height="390"
                loading="lazy"
              />
            </figure>
            <div className="day-flow">
              {data.schedule.map((step, i) => (
                <article className={`day-step step-${i}`} key={step.title}>
                  <SiteImage
                    src={`/images/campus/${step.image}.webp`}
                    alt={`Illustrative ${step.title.toLowerCase()} scene`}
                    width="240"
                    height="140"
                    loading="lazy"
                  />
                  <div>
                    <span className="day-number" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <h3>{step.title}</h3>
                      <small>
                        {i === data.schedule.length - 1
                          ? data.settings.schoolHours.split("–")[1]?.trim() ||
                            step.time
                          : step.time}
                      </small>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div className="section-foot">
            <span>Proposed schedule · Illustrative activity images</span>
            <span>{data.settings.lunchPolicy}</span>
          </div>
        </section>
        <section id="admission-enquiry" className="section compact">
          <div className="split admission-layout">
            <div>
              <Heading section={s("admission-enquiry")} />
              <p className="admission-label">
                Enquiries Open for {data.settings.academicYear} &nbsp; | &nbsp;
                Classes 1–7
              </p>
              <div className="enquiry-facts">
                <span>
                  <BookOpen />
                  Classes 1–7
                </span>
                <span>
                  <Clock />
                  {data.settings.schoolHours}
                </span>
                <span>
                  <Building2 />
                  Planned CBSE curriculum
                </span>
                <span>
                  <Users />
                  Maximum 30 students
                </span>
              </div>
              <CampusPhoto src={s("admission-enquiry").image} />
              <small>
                Planned CBSE curriculum. Affiliation application in progress.
              </small>
            </div>
            <div>
              <PublishedItems items={data.resources.announcements} />
              <EnquiryForm settings={data.settings} preview={preview} />
            </div>
          </div>
        </section>
        <section id="contact" className="section compact contact-section">
          <Heading section={s("contact")} />
          <div className="contact-layout">
            <FAQs faqs={data.faqs} />
            <ContactCard data={data} />
          </div>
        </section>
      </main>
      <Footer data={data} />
    </>
  );
}
