import { ReferencePhoto, WhatsAppLink } from "../school-ui";
import EnquiryLink from "../enquiry-link";
import { littleBudsHero, type HeroCopy } from "@sra/platform/website-media";

const programs = [
  { name: "Playgroup", crop: [489, 788, 77, 91] as const, color: "cyan" },
  { name: "Pre-KG", crop: [778, 796, 88, 77] as const, color: "pink" },
  { name: "LKG", crop: [1065, 802, 113, 69] as const, color: "green" },
  { name: "UKG", crop: [1367, 793, 88, 83] as const, color: "yellow" },
];
export default function HeroSection({ copy = littleBudsHero }: {copy?: HeroCopy}) {
  return <section id="home" className="hero-section"><div className="hero-main"><div className="hero-copy">
    <p className="eyebrow hero-eyebrow"><span />{copy.eyebrow}</p>
    <h1>{copy.title === littleBudsHero.title ? <><span className="hero-opening">A happy place to</span>{" "}learn, <em>explore</em>{" "}<span className="hero-belong">&amp; belong.</span></> : <span className="hero-opening">{copy.title}</span>}</h1>
    <p className="hero-description">{copy.body}</p>
    <div className="hero-actions"><WhatsAppLink /><a className="button button-outline" href="#our-school">Discover Our School</a></div>
    <p className="line-note">Learning with care since 2021</p><div className="hero-confetti" aria-hidden="true"><i /><i /></div>
    </div><div className="hero-collage"><div className="hero-main-photo"><ReferencePhoto section={1} desktop={[660,132,942,394]} mobile={[40,632,856,354]} alt="A teacher and children explore Montessori learning materials together." eager /><span className="photo-label">Learning through play</span></div><ReferencePhoto section={1} desktop={[659,537,520,192]} mobile={[41,998,446,180]} alt="Outdoor playground with colourful slides and climbing equipment." eager /><ReferencePhoto section={1} desktop={[1185,537,416,192]} mobile={[497,998,399,180]} alt="Little hands exploring a wooden shape-sorting puzzle." eager /></div></div>
    <div className="program-strip"><div className="program-strip-title"><h2>Explore our early<br className="desktop-break" /> years programs</h2></div><div className="program-shortcuts">{programs.map(program => <EnquiryLink key={program.name} program={program.name} className={`program-shortcut accent-${program.color}`}><ReferencePhoto section={1} desktop={program.crop} useDesktopOnMobile alt="" /><span>{program.name.toUpperCase()}</span></EnquiryLink>)}</div></div>
  </section>;
}
