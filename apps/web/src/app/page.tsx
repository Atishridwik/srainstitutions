import HeroSection from "@/components/sections/hero";
import AboutSection from "@/components/sections/about";
import ProgramsSection from "@/components/sections/programs";
import FacilitiesSection from "@/components/sections/facilities";
import GallerySection from "@/components/sections/gallery";
import TestimonialsSection from "@/components/sections/testimonials";
import ContactSection from "@/components/sections/contact";
import FooterSection from "@/components/sections/footer";

export default function Home() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <ProgramsSection />
      <FacilitiesSection />
      <GallerySection />
      <TestimonialsSection />
      <ContactSection />
      <FooterSection />
    </>
  );
}
