import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { informationPages } from "@/lib/information-pages";
import { PUBLIC_ORIGIN, fullSchoolAddress, school } from "@/lib/site";
import { schoolPageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
type Slug = keyof typeof informationPages;
const programmes = [
  { id: "playgroup", name: "Playgroup", detail: "Playgroup introduces the school routine through guided play and social interaction. Ask the admissions team about joining Playgroup and what your child can expect on their first visit." },
  { id: "pre-kg", name: "Pre-KG", detail: "Pre-KG gives children a way to explore through hands-on activities. A campus visit is a chance to see the kinds of Montessori materials children use and discuss your child’s readiness." },
  { id: "lkg", name: "LKG", detail: "Lower Kindergarten builds on hands-on discovery. Ask how the teachers use classroom activities such as pouring and sorting to practise focus, coordination and independence." },
  { id: "ukg", name: "UKG", detail: "Upper Kindergarten builds independence before the move to primary school. Speak with the team about the daily routine and how they can support your child’s next step." },
];

function isInformationPage(slug: string): slug is Slug {
  return Object.hasOwn(informationPages, slug);
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  if (!isInformationPage(slug)) return {};
  const { title, description } = informationPages[slug];
  return schoolPageMetadata(`/${slug}`, title, description);
}

export default async function InformationPage({ params }: Props) {
  const [{ slug }, requestHeaders] = await Promise.all([params, headers()]);
  if (!isInformationPage(slug)) notFound();
  const page = informationPages[slug];
  const url = `${PUBLIC_ORIGIN}/${slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${url}#webpage`, url, name: page.title, description: page.description, inLanguage: "en-IN",
        about: { "@id": `${PUBLIC_ORIGIN}/#school` }, isPartOf: { "@id": `${PUBLIC_ORIGIN}/#website` } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: school.name, item: `${PUBLIC_ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: page.label, item: url },
      ] },
    ],
  };
  return (
    <main id="main-content" className="privacy-content littlebuds-information">
      <script type="application/ld+json" nonce={requestHeaders.get("x-nonce") ?? undefined}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb">
        <Link href="/" prefetch={false}>{school.name}</Link>
        {" / "}<span aria-current="page">{page.label}</span>
      </nav>
      <h1>{page.heading}</h1>
      {slug === "programmes" && <>
        <p>SRA Little Buds Academy offers Playgroup, Pre-KG, Lower Kindergarten (LKG) and Upper Kindergarten (UKG) in Sulur, Coimbatore. Guided play and hands-on activities support the academy’s Montessori-inspired approach.</p>
        <div className="littlebuds-programme-guide">
          {programmes.map(({ id, name, detail }) => <section id={id} key={id}><h2>{name}</h2><p>{detail}</p></section>)}
        </div>
        <h2>Which programme should my child start in?</h2>
        <p>Discuss your child’s age, previous school experience and readiness with the admissions team. They can confirm eligibility and programme availability.</p>
        <Link href="/admissions" className="button button-blue" prefetch={false}>How to enquire</Link>
      </>}
      {slug === "admissions" && <>
        <p>Families can enquire about Pre-KG, LKG and UKG at SRA Little Buds Academy in Sulur. For Playgroup, contact the school team directly.</p>
        <h2>How to register your interest</h2>
        <ol>
          <li>Choose the <Link href="/programmes" prefetch={false}>early years programme</Link> you want to discuss.</li>
          <li>Use the online enquiry form to share your name, mobile number and preferred programme. Sharing your child’s age group is optional.</li>
          <li>Talk with the admissions team about age eligibility, documents and availability. You can also request a campus visit through the form.</li>
        </ol>
        <h2>What happens after I submit?</h2>
        <p>The school can use the contact details you provide to respond and discuss next steps. An enquiry is an expression of interest. The team confirms visits and admissions separately.</p>
        <Link href="/#admissions" className="button button-blue" prefetch={false}>Open the enquiry form</Link>
      </>}
      {slug === "contact" && <>
        <p>SRA Little Buds Academy is in Brindhavan Garden, Sulur, Coimbatore. Contact the academy to discuss early years programmes, admissions or transport availability for your area.</p>
        <h2>School address</h2>
        <address>{fullSchoolAddress}, India</address>
        <p><a href={school.directions}>Get campus directions</a></p>
        <h2>Arrange a visit</h2>
        <p>Call <a href={`tel:${school.telephone}`}>{school.phone}</a> or <a href={school.whatsapp}>message the school on WhatsApp</a> to check available visit times before travelling.</p>
        <Link href="/admissions" className="button button-blue" prefetch={false}>Read the admissions guide</Link>
      </>}
    </main>
  );
}
