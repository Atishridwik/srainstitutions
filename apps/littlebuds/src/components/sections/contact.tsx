import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { DIRECTIONS, Dots, NumberBadge, PHONE, ReferencePhoto, SectionHeading, WhatsAppLink, WHATSAPP } from "../school-ui";
import { school } from "@/lib/site";

export const QUESTIONS = [
  ["Which programs do you offer?", "Playgroup, Pre-KG, LKG and UKG."],
  ["Can we visit the campus?", "Yes. Message us to arrange a visit."],
  ["How does admission work?", "Enquire, visit, then discuss eligibility and next steps."],
  ["Is transport available?", "Yes. Ask our team about your location."],
  ["How do you support safety?", "CCTV, pickup-card procedures and first-aid kits."],
  ["What documents are needed?", "Our team will guide you through the required documents."],
];

export default function ContactSection() {
  return <section id="contact" className="school-section contact-section decorated-section"><SectionHeading eyebrow="Parent help desk" title={<>Questions? We’re here to <em>help.</em></>} className="heading-stacked" /><div className="contact-grid"><div className="faq-grid">{QUESTIONS.map(([question, answer], index) => <article className="faq-card" key={question}><NumberBadge number={index + 1} /><div><h3>{question}</h3><p>{answer}</p></div></article>)}</div><div className="contact-panels"><div className="guidance-panel"><h3>Need a little more guidance?</h3><div className="guidance-actions"><WhatsAppLink /><a className="contact-phone" href="tel:+919865875567">{PHONE}</a></div></div><div className="find-us-panel"><div><h3>Find us</h3><address className="school-address"><MapPin aria-hidden="true" /><span>{school.streetAddress}<br />{school.addressLocality}<br />{school.addressRegion} {school.postalCode}</span></address><a className="button button-blue" href={DIRECTIONS} target="_blank" rel="noopener noreferrer">Get Directions<ArrowUpRight aria-hidden="true" /></a></div><ReferencePhoto section={9} desktop={[1278, 590, 350, 214]} mobile={[400, 1250, 492, 277]} alt="SRA Little Buds Academy campus entrance in Sulur, Coimbatore." /></div></div></div><div className="contact-bottom"><a href={WHATSAPP} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" /><span>Can’t find your answer? Ask us directly on WhatsApp.</span></a><span className="contact-rule" /><Dots /></div></section>;
}
