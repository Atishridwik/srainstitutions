import { Callout, NumberBadge, ReferencePhoto, SectionHeading, TextLink, type Crop } from "../school-ui";

const differences: { label: string; title: string; emphasis: string; desktop: Crop; mobile: Crop; href: string }[] = [
  { label: "Learning with purpose", title: "Hands-on", emphasis: "discovery", desktop: [61, 278, 508, 313], mobile: [56, 338, 829, 241], href: "#philosophy" },
  { label: "Every child matters", title: "Attention to", emphasis: "each child", desktop: [585, 278, 507, 313], mobile: [57, 771, 828, 226], href: "#programs" },
  { label: "Everyday peace of mind", title: "Care in the", emphasis: "details", desktop: [1107, 278, 508, 313], mobile: [56, 1183, 829, 199], href: "#campus" },
];
export default function AboutSection() {
  return <section id="our-school" className="school-section difference-section decorated-section"><SectionHeading eyebrow="The Little Buds difference" title="Why Little Buds?" /><div className="difference-grid">{differences.map((item, index) => <article className="difference-card wave-card" key={item.label}><ReferencePhoto section={2} desktop={item.desktop} mobile={item.mobile} alt={index === 0 ? "A child discovers a colourful stacking activity." : index === 1 ? "A teacher gives individual attention during a puzzle activity." : "A child and parent are welcomed by a teacher at the campus."} /><div className="difference-copy"><p className="card-kicker"><NumberBadge number={index + 1} /><span>{item.label}</span></p><h3>{item.title} <em>{item.emphasis}</em></h3><TextLink href={item.href}>Learn more</TextLink></div></article>)}</div><Callout label="Arrange a Campus Visit" visit>See the Little Buds difference for yourself.</Callout></section>;
}
