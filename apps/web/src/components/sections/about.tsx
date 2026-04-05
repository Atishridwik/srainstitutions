"use client";
import { useEffect, useRef, useState } from "react";

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function AboutSection() {
  const { ref, visible } = useScrollReveal();
  return (
    <section id="about" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={ref}
          className={`grid lg:grid-cols-2 gap-16 items-center transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <div className="about-image relative">
            <div className="absolute inset-0 rounded-[2rem] -rotate-2 opacity-50"
              style={{ background: "linear-gradient(135deg, rgba(209,250,229,0.4), rgba(219,234,254,0.4))" }} />
            <img
              src="https://images.unsplash.com/photo-1576495199011-eb94736d05d6?w=700&auto=format&fit=crop&q=80"
              alt="Our Montessori classroom"
              className="relative rounded-[2rem] shadow-soft w-full object-cover aspect-[4/3]"
            />
            <div className="absolute -bottom-5 -right-5 bg-green-pastel rounded-2xl px-5 py-4 shadow-card">
              <div className="font-black text-2xl">🌱</div>
              <div className="font-bold text-sm text-gray-700">Holistic Learning</div>
            </div>
          </div>

          {/* Content */}
          <div className="about-content">
            <div className="inline-flex items-center gap-2 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 inline-block" />
              <span className="text-xs font-black uppercase tracking-[0.18em] text-orange-500">About Our School</span>
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 inline-block" />
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-6 leading-tight heading-accent pb-4">
              Where Little Buds Bloom into Confident Learners
            </h2>

            <p className="text-gray-500 leading-relaxed mb-4">
              SRA Little Buds Academy is run by the{" "}
              <strong className="text-gray-800">Sree Arumugham Valliammal Educational and Charitable Trust</strong>.
              We believe every child is unique, and our mission is to create an environment where each little bud
              can blossom at their own pace.
            </p>
            <p className="text-gray-500 leading-relaxed mb-7">
              Our teachers undergo continuous training to maintain the highest educational standards. We follow an
              integrated Montessori curriculum with spacious rooms designed to encourage exploration, creativity,
              and independent thinking.
            </p>

            <div className="flex flex-wrap gap-2.5 mb-8">
              {["🏛️ Est. 2021", "♀️ Women-Owned", "📜 Montessori Certified", "⭐ 4.7 Rating"].map(chip => (
                <span key={chip} className="about-chip bg-yellow-pastel rounded-full px-4 py-1.5 text-sm font-bold text-gray-700">{chip}</span>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { value: "170+", label: "Happy Students" },
                { value: "15+", label: "Trained Teachers" },
                { value: "5", label: "Years of Excellence" },
              ].map(stat => (
                <div key={stat.label} className="about-stat text-center p-4 bg-cream rounded-2xl border border-gray-100">
                  <div className="text-2xl font-black text-gradient-apricot">{stat.value}</div>
                  <div className="text-xs text-gray-500 font-semibold mt-1">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => scrollTo("programs")}
                className="rounded-full font-bold px-7 py-3 text-sm border-2 border-gray-200 hover:border-orange-400 hover:bg-orange-50 transition-colors bg-white text-gray-800"
              >
                Our Programs →
              </button>
              <button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent("set-contact-type", { detail: "visit" }));
                  setTimeout(() => scrollTo("contact"), 50);
                }}
                className="rounded-full font-bold px-7 py-3 text-sm text-white shadow-elevated hover:scale-105 transition-transform"
                style={{ background: "linear-gradient(135deg, #c2410c, #f97316)" }}
              >
                📅 Book a Visit
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
