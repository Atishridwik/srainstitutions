import { ArrowUpRight } from "lucide-react";
import EnquiryLink from "../enquiry-link";
import { Callout, NumberBadge, ReferencePhoto, SectionHeading, WHATSAPP, type Crop } from "../school-ui";
const programs: { name: string; tagline: string; desktop: Crop; mobile: Crop }[] = [
  { name: "Playgroup", tagline: "Play, explore & belong", desktop: [31, 247, 411, 291], mobile: [30, 310, 405, 295] },
  { name: "Pre-KG", tagline: "Curiosity comes alive", desktop: [844, 247, 409, 291], mobile: [30, 632, 405, 289] },
  { name: "LKG", tagline: "Discovering new ideas", desktop: [31, 559, 411, 277], mobile: [30, 945, 405, 269] },
  { name: "UKG", tagline: "Growing ready for what’s next", desktop: [845, 559, 408, 277], mobile: [30, 1239, 405, 272] },
];
export default function ProgramsSection() {
  return <section id="programs" className="school-section programs-section decorated-section"><SectionHeading eyebrow="Our programs" title="A beginning for every stage." /><div className="programs-grid">{programs.map((program, index) => <article className="program-card wave-card" key={program.name}><ReferencePhoto section={4} desktop={program.desktop} mobile={program.mobile} alt={`${program.name} children learning through play and discovery.`} /><div className="program-copy"><p className="card-kicker"><NumberBadge number={index + 1} /><span>{program.name.toUpperCase()}</span></p><h3>{program.name}</h3><p className="program-tagline">{program.tagline}</p><EnquiryLink className="text-link" program={program.name}>Explore program<ArrowUpRight aria-hidden="true" /></EnquiryLink></div></article>)}</div><Callout label="Ask Our Team on WhatsApp" href={`${WHATSAPP}?text=${encodeURIComponent("Hello! Please help me choose a program for my child.")}`}>Not sure which program fits your child?</Callout></section>;
}
