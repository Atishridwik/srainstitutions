import { Callout, NumberBadge, ReferencePhoto, SectionHeading, type Crop } from "../school-ui";
const moments: { title: string; description: string; desktop: Crop; mobile: Crop }[] = [
  { title: "A warm welcome", description: "Belonging begins here", desktop: [30, 294, 413, 426], mobile: [51, 370, 449, 273] },
  { title: "Explore & discover", description: "Learning with curious hands", desktop: [452, 345, 380, 379], mobile: [51, 683, 449, 270] },
  { title: "Move & make friends", description: "Play builds connection", desktop: [847, 293, 387, 420], mobile: [50, 992, 450, 237] },
  { title: "Create & express", description: "Imagination takes shape", desktop: [1241, 324, 402, 400], mobile: [51, 1268, 449, 257] },
];
export default function SchoolLifeSection() {
  return <section id="school-life" className="school-section life-section decorated-section"><SectionHeading eyebrow="Life at Little Buds" title="A day of little discoveries." sprout /><div className="day-journey"><svg className="journey-line" viewBox="0 0 1450 100" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="M0 36 C230 -55 240 98 470 87 S750 -55 950 31 S1200 87 1450 42" stroke="currentColor" strokeWidth="3" /></svg>{moments.map((moment, index) => <article className="day-moment" key={moment.title}><div className="day-image"><NumberBadge number={index + 1} /><ReferencePhoto section={5} desktop={moment.desktop} mobile={moment.mobile} alt={moment.title} /></div><div className="day-caption"><h3>{moment.title}</h3><p className="line-note">{moment.description}</p></div></article>)}</div><Callout label="Explore School Life" href="#gallery">Every day brings something new to discover.</Callout></section>;
}
