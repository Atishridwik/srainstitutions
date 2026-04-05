"use client";
import { Sparkles } from "lucide-react";

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

function HeroDoodles() {
  return (
    <>
      <svg aria-hidden className="absolute top-0 right-0 w-1/2 h-full opacity-40 pointer-events-none" viewBox="0 0 600 700" fill="none">
        <ellipse cx="380" cy="320" rx="260" ry="280" fill="#fef3c7" />
        <ellipse cx="480" cy="200" rx="160" ry="150" fill="#dbeafe" />
        <ellipse cx="300" cy="480" rx="180" ry="140" fill="#fce7f3" />
      </svg>
      <svg aria-hidden className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1200 700" fill="none">
        <polygon points="80,60 88,82 112,82 94,96 101,118 80,104 59,118 66,96 48,82 72,82" fill="#fde68a" opacity="0.7" />
        <polygon points="1100,120 1106,138 1124,138 1110,149 1115,167 1100,156 1085,167 1090,149 1076,138 1094,138" fill="#fce7f3" opacity="0.55" />
        <polygon points="200,580 206,598 224,598 210,609 215,627 200,616 185,627 190,609 176,598 194,598" fill="#dbeafe" opacity="0.5" />
        <circle cx="1060" cy="540" r="28" fill="#d1fae5" opacity="0.45" />
        <circle cx="140" cy="380" r="18" fill="#fef3c7" opacity="0.4" />
        <circle cx="600" cy="80" r="12" fill="#fce7f3" opacity="0.35" />
        <path d="M 900 620 Q 960 530 1020 620" stroke="#fde68a" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.5" />
        <path d="M 910 630 Q 960 545 1010 630" stroke="#dbeafe" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.4" />
        {[0,1,2,3].map(r => [0,1,2,3].map(c => (
          <circle key={`${r}-${c}`} cx={40+c*22} cy={140+r*22} r="3" fill="#f97316" opacity="0.18" />
        )))}
      </svg>
    </>
  );
}

export default function HeroSection() {
  return (
    <section id="home" className="relative min-h-screen flex items-center overflow-hidden pt-16" style={{ backgroundColor: "#fdf8f0" }}>
      <HeroDoodles />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center py-20">
          {/* Left */}
          <div className="card-reveal-1">
            <div className="hero-badge inline-flex items-center gap-2 bg-white/80 border border-gray-200 rounded-full px-4 py-1.5 mb-7 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-xs font-black text-gray-600 tracking-wide">Women-Owned · Est. 2021 · Sulur, Tamil Nadu</span>
            </div>
            <h1 className="hero-title text-4xl sm:text-5xl lg:text-[58px] font-black text-gray-900 leading-[1.08] mb-6 tracking-tight">
              Nurturing
              <span className="block text-gradient-apricot">Young Minds</span>
              <span className="block">for a Bright Future</span>
            </h1>
            <p className="hero-desc text-base sm:text-lg text-gray-500 leading-relaxed mb-9 max-w-lg">
              SRA Little Buds Academy is a premium Montessori play school where every child blossoms. Advanced teaching methods, audio-visual learning, and a safe, loving environment—all under one roof.
            </p>
            <div className="hero-btns flex flex-wrap gap-3 mb-10">
              <button onClick={() => scrollTo("contact")}
                className="rounded-full font-black text-[15px] px-8 py-3.5 shadow-elevated hover:scale-[1.02] active:scale-[0.98] transition-transform text-white"
                style={{ background: "linear-gradient(135deg, #c2410c, #f97316)" }}>
                Enroll Your Child
              </button>
              <button onClick={() => {
                  window.dispatchEvent(new CustomEvent("set-contact-type", { detail: "visit" }));
                  setTimeout(() => scrollTo("contact"), 50);
                }}
                className="rounded-full font-bold text-[15px] px-8 py-3.5 border-2 border-gray-200 hover:border-orange-400 hover:bg-orange-50 transition-colors bg-white text-gray-800">
                Book a Visit
              </button>
            </div>
            <div className="hero-pills flex flex-wrap gap-2.5">
              {["🎨 Montessori","🖥️ Audio-Visual","🛡️ Safe & Secure","🎯 Activity-Based"].map(item => (
                <span key={item} className="bg-white/90 border border-gray-200 rounded-full px-4 py-1.5 text-xs font-bold text-gray-600 shadow-xs">{item}</span>
              ))}
            </div>
          </div>
          {/* Right */}
          <div className="hero-image relative flex justify-center lg:justify-end card-reveal-2">
            <div className="relative w-full max-w-[440px]">
              <div className="absolute inset-0 rounded-[2rem] pulse-ring" style={{ background: "linear-gradient(135deg, rgba(254,243,199,0.6), rgba(219,234,254,0.4))" }} />
              <div className="absolute inset-0 rounded-[2rem] translate-x-3 translate-y-3" style={{ background: "linear-gradient(135deg, rgba(253,230,138,0.45), rgba(252,231,243,0.35))" }} />
              <img src="https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800&auto=format&fit=crop&q=85"
                alt="Teacher with children at SRA Little Buds Academy"
                className="relative rounded-[2rem] shadow-elevated w-full object-cover aspect-[4/3] z-10" />
              <div className="hero-badge-rating absolute -bottom-5 -left-5 z-20 bg-white rounded-2xl shadow-elevated px-4 py-3 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-yellow-pastel flex items-center justify-center text-xl">⭐</div>
                <div>
                  <div className="font-black text-sm text-gray-900 leading-tight">4.7 / 5.0</div>
                  <div className="text-xs text-gray-500">71 Parent Reviews</div>
                </div>
              </div>
              <div className="hero-badge-kids absolute -top-5 -right-5 z-20 bg-white rounded-2xl shadow-elevated px-4 py-3 text-center">
                <div className="font-black text-2xl text-gray-900 leading-none">170+</div>
                <div className="text-xs text-gray-500 font-bold mt-0.5">Happy Kids</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-none pointer-events-none">
        <svg aria-hidden viewBox="0 0 1440 56" fill="none" preserveAspectRatio="none" className="w-full h-14">
          <path d="M0 56 L0 28 Q360 0 720 28 Q1080 56 1440 28 L1440 56 Z" fill="white" />
        </svg>
      </div>
    </section>
  );
}
