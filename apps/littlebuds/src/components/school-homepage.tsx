import SchoolHeader from "./school-header";
import HeroSection from "./sections/hero";
import AboutSection from "./sections/about";
import PhilosophySection from "./sections/philosophy";
import ProgramsSection from "./sections/programs";
import SchoolLifeSection from "./sections/school-life";
import FacilitiesSection from "./sections/facilities";
import GallerySection from "./sections/gallery";
import AdmissionsSection from "./sections/admissions";
import ContactSection from "./sections/contact";
import { preload } from "react-dom";
import type { HeroCopy } from "@sra/platform/website-media";

export default function SchoolHomepage({ preview = false, hero }: { preview?: boolean; hero?: HeroCopy }) {
  preload("/fonts/poppins-600-normal.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/poppins-400-normal.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return <><SchoolHeader basePath={preview ? "/preview" : "/"} /><main id="main-content" className="school-homepage">
    <HeroSection copy={hero} /><AboutSection /><PhilosophySection /><ProgramsSection /><SchoolLifeSection />
    <FacilitiesSection /><GallerySection /><AdmissionsSection /><ContactSection />
  </main></>;
}
