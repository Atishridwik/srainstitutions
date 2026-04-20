import HeroSection from "@/components/sections/hero";
import AboutSection from "@/components/sections/about";
import ProgramsSection from "@/components/sections/programs";
import FacilitiesSection from "@/components/sections/facilities";
import GallerySection from "@/components/sections/gallery";
import TestimonialsSection from "@/components/sections/testimonials";
import FAQSection from "@/components/sections/faq";
import ContactSection from "@/components/sections/contact";
import FooterSection from "@/components/sections/footer";

export default function Home() {
  return (
    <>
      <h1 className="sr-only">SRA Little Buds Academy - Premium Montessori Kindergarten in Sulur, Tamil Nadu</h1>
      <HeroSection />
      <AboutSection />
      <ProgramsSection />
      <FacilitiesSection />
      <GallerySection />
      <TestimonialsSection />
      <FAQSection />
      <ContactSection />
      <FooterSection />
    </>
  );
}
