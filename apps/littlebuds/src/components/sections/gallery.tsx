"use client";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Callout, ReferencePhoto, SectionHeading, type Crop } from "../school-ui";

const filters = ["All Moments", "Learning", "Play", "Creativity", "Everyday Life"] as const;
type Category = typeof filters[number];
const moments: { title: string; category: Category; desktop: Crop; mobile: Crop }[] = [
  { title: "Learning by doing", category: "Learning", desktop: [13, 273, 721, 297], mobile: [23, 454, 439, 345] },
  { title: "Art & expression", category: "Creativity", desktop: [749, 272, 352, 298], mobile: [481, 454, 437, 345] },
  { title: "Outdoor exploration", category: "Play", desktop: [1115, 272, 544, 298], mobile: [23, 820, 439, 319] },
  { title: "Story time", category: "Everyday Life", desktop: [13, 584, 510, 260], mobile: [481, 820, 437, 319] },
  { title: "Building together", category: "Play", desktop: [538, 584, 671, 260], mobile: [23, 1159, 439, 327] },
  { title: "Curious discoveries", category: "Learning", desktop: [1225, 584, 434, 260], mobile: [481, 1159, 437, 327] },
];

export default function GallerySection() {
  const [filter, setFilter] = useState<Category>("All Moments");
  const visible = moments.filter(moment => filter === "All Moments" || moment.category === filter);

  return <section id="gallery" className="school-section gallery-section decorated-section">
    <SectionHeading eyebrow="Life at Little Buds" title="Moments of Growth."><a className="text-link gallery-view" href="#gallery-photos" onClick={() => setFilter("All Moments")}>View Full Gallery<ArrowUpRight aria-hidden="true" /></a></SectionHeading>
    <div className="gallery-filters" role="group" aria-label="Filter school moments">{filters.map(category => <button key={category} type="button" aria-pressed={filter === category} className={filter === category ? "is-selected" : ""} onClick={() => setFilter(category)}>{category}</button>)}</div>
    <div id="gallery-photos" className={`gallery-grid ${filter !== "All Moments" ? "gallery-filtered" : ""}`} aria-live="polite">{visible.map(moment => <figure className="gallery-tile" key={moment.title}><ReferencePhoto section={7} desktop={moment.desktop} mobile={moment.mobile} alt={moment.title} /><figcaption className="gallery-caption">{moment.title}</figcaption></figure>)}</div>
    <Callout label="Explore School Life" href="#school-life" light>Every little moment is part of a bigger story.</Callout>
  </section>;
}
