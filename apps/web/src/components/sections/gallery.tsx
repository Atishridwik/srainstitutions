"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { gsap } from "gsap";

const GALLERY = [
  { label: "Classroom",    desc: "Spacious Montessori learning rooms",   src: "https://images.unsplash.com/photo-1576495199011-eb94736d05d6?w=1400&auto=format&fit=crop&q=90" },
  { label: "Activities",   desc: "Creative arts & craft sessions",        src: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1400&auto=format&fit=crop&q=90" },
  { label: "Outdoor Play", desc: "Fun in our outdoor playground",         src: "https://images.unsplash.com/photo-1472162072942-cd5147eb3902?w=1400&auto=format&fit=crop&q=90" },
  { label: "Events",       desc: "Celebrations & special occasions",      src: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1400&auto=format&fit=crop&q=90" },
  { label: "Learning",     desc: "Audio-visual interactive lessons",      src: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=1400&auto=format&fit=crop&q=90" },
  { label: "Fun Time",     desc: "Story time & group activities",         src: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1400&auto=format&fit=crop&q=90" },
];

const KB = [
  { fromScale: 1.1, toScale: 1.0,  fromX: "2%",  fromY: "2%",  toX: "0%",  toY: "0%" },
  { fromScale: 1.0, toScale: 1.1,  fromX: "0%",  fromY: "0%",  toX: "-2%", toY: "-2%" },
  { fromScale: 1.08,toScale: 1.0,  fromX: "-2%", fromY: "1%",  toX: "0%",  toY: "0%" },
  { fromScale: 1.0, toScale: 1.1,  fromX: "1%",  fromY: "-1%", toX: "-1%", toY: "1%" },
  { fromScale: 1.1, toScale: 1.0,  fromX: "0%",  fromY: "2%",  toX: "0%",  toY: "0%" },
  { fromScale: 1.0, toScale: 1.08, fromX: "-1%", fromY: "0%",  toX: "1%",  toY: "-1%" },
];

export default function GallerySection() {
  const [idx, setIdx] = useState(0);
  const [animating, setAnimating] = useState(false);
  const dirRef     = useRef<"next" | "prev">("next");
  const isFirst    = useRef(true);
  const prevIdx    = useRef(0);
  const kbTween    = useRef<gsap.core.Tween | null>(null);

  const outSlideRef = useRef<HTMLDivElement>(null);
  const inSlideRef  = useRef<HTMLDivElement>(null);
  const inImgRef    = useRef<HTMLImageElement>(null);
  const curtainRef  = useRef<HTMLDivElement>(null);
  const titleRef    = useRef<HTMLDivElement>(null);
  const descRef     = useRef<HTMLDivElement>(null);
  const counterRef  = useRef<HTMLDivElement>(null);

  const total = GALLERY.length;

  const startKB = useCallback((img: HTMLImageElement | null, i: number) => {
    if (!img) return;
    const kb = KB[i % KB.length];
    if (kbTween.current) kbTween.current.kill();
    gsap.set(img, { scale: kb.fromScale, x: kb.fromX, y: kb.fromY });
    kbTween.current = gsap.to(img, { scale: kb.toScale, x: kb.toX, y: kb.toY, duration: 6, ease: "none" });
  }, []);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      startKB(inImgRef.current, 0);
      return;
    }

    const dir = dirRef.current;
    const out = outSlideRef.current;
    const inS = inSlideRef.current;
    const inImg = inImgRef.current;
    const curtain = curtainRef.current;
    if (!out || !inS) { setAnimating(false); return; }

    if (kbTween.current) kbTween.current.kill();
    const kb = KB[idx % KB.length];
    if (inImg) gsap.set(inImg, { scale: kb.fromScale, x: kb.fromX, y: kb.fromY });

    gsap.set(inS,  { zIndex: 2, clipPath: dir === "next" ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" });
    gsap.set(out,  { zIndex: 1 });

    const tl = gsap.timeline({
      onComplete: () => { prevIdx.current = idx; setAnimating(false); startKB(inImg, idx); },
    });
    tlRef.current = tl;

    if (curtain) {
      tl.fromTo(curtain,
        { scaleX: 0, transformOrigin: dir === "next" ? "left center" : "right center", opacity: 1 },
        { scaleX: 1, duration: 0.18, ease: "power4.in" }, 0)
        .to(curtain, { scaleX: 0, transformOrigin: dir === "next" ? "right center" : "left center", duration: 0.18, ease: "power4.out" }, 0.18);
    }

    tl.to(inS,  { clipPath: "inset(0 0% 0 0)", duration: 0.45, ease: "power4.inOut" }, 0.05);
    tl.to(out,  { scale: 0.9, rotation: dir === "next" ? -3 : 3, opacity: 0, duration: 0.38, ease: "power3.in" }, 0.05);

    if (titleRef.current) {
      const chars = titleRef.current.querySelectorAll<HTMLElement>(".char");
      tl.fromTo(chars, { y: 40, opacity: 0, rotationX: -60 }, { y: 0, opacity: 1, rotationX: 0, duration: 0.5, stagger: 0.04, ease: "back.out(2)" }, 0.45);
    }
    if (descRef.current)    tl.fromTo(descRef.current,    { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, 0.6);
    if (counterRef.current) tl.fromTo(counterRef.current, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" }, 0.55);
    if (inImg) tl.to(inImg, { scale: kb.toScale, x: kb.toX, y: kb.toY, duration: 6, ease: "none" }, 0.05);
  }, [idx, startKB]);

  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const go = useCallback((nextIdx: number, dir: "next" | "prev") => {
    if (nextIdx === idx) return;
    // Kill any running animation immediately
    if (tlRef.current) tlRef.current.kill();
    dirRef.current = dir;
    setAnimating(true);
    setIdx(nextIdx);
  }, [idx]);

  const goNext = useCallback(() => go((idx + 1) % total, "next"), [idx, total, go]);
  const goPrev = useCallback(() => go((idx - 1 + total) % total, "prev"), [idx, total, go]);
  const goTo   = useCallback((i: number) => go(i, i > idx ? "next" : "prev"), [idx, go]);
  useEffect(() => { const t = setInterval(goNext, 5500); return () => clearInterval(t); }, [goNext]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "ArrowRight") goNext(); if (e.key === "ArrowLeft") goPrev(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [goNext, goPrev]);

  const cur  = GALLERY[idx];
  const prev = GALLERY[prevIdx.current];
  const showBoth = animating && prevIdx.current !== idx;

  const titleChars = cur.label.split("").map((c, i) => (
    <span key={i} className="char inline-block" style={{ perspective: "400px" }}>{c === " " ? "\u00A0" : c}</span>
  ));

  return (
    <section id="gallery" className="py-24 overflow-hidden" style={{ backgroundColor: "#fdf8f0" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="section-header text-center mb-14">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
            <span className="text-xs font-black uppercase tracking-[0.18em] text-orange-500">Life at SRA</span>
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 heading-accent pb-4">
            Moments of Joy & Learning
          </h2>
          <p className="text-gray-500 mt-6 max-w-xl mx-auto text-base">
            A glimpse into the vibrant, colourful world of SRA Little Buds Academy.
          </p>
        </div>

        {/* Image stage — no buttons inside */}
        <div className="max-w-5xl mx-auto">
          <div className="relative rounded-[2rem] overflow-hidden bg-black shadow-2xl" style={{ aspectRatio: "16/9" }}>

            {/* Outgoing */}
            {showBoth && (
              <div ref={outSlideRef} className="absolute inset-0 overflow-hidden" style={{ zIndex: 1 }}>
                <img src={prev.src} alt={prev.label} className="w-full h-full object-cover will-change-transform" draggable={false} />
              </div>
            )}

            {/* Current */}
            <div ref={inSlideRef} className="absolute inset-0 overflow-hidden" style={{ zIndex: showBoth ? 2 : 1, clipPath: "inset(0 0% 0 0)" }}>
              <img ref={inImgRef} src={cur.src} alt={cur.label} className="w-full h-full object-cover will-change-transform" draggable={false} />
            </div>

            {/* Curtain flash */}
            <div ref={curtainRef} className="absolute inset-0 z-30 pointer-events-none"
              style={{ background: "linear-gradient(90deg,rgba(255,200,100,0.5),rgba(255,255,255,0.7))", scaleX: 0, transformOrigin: "left center" }} />

            {/* Vignette */}
            <div className="absolute inset-0 pointer-events-none z-10"
              style={{ background: "radial-gradient(ellipse at center,transparent 50%,rgba(0,0,0,0.5) 100%)" }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent pointer-events-none z-10" />

            {/* Label */}
            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8 z-20 pointer-events-none">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div ref={titleRef} className="text-white font-black text-2xl sm:text-4xl tracking-tight leading-none mb-1 overflow-hidden" style={{ perspective: "600px" }}>
                    {titleChars}
                  </div>
                  <div ref={descRef} className="text-white/60 text-xs sm:text-sm font-medium">{cur.desc}</div>
                </div>
                <div ref={counterRef} className="flex-shrink-0 text-right">
                  <div className="text-orange-400 font-black text-2xl sm:text-4xl leading-none">{String(idx + 1).padStart(2, "0")}</div>
                  <div className="text-white/30 text-xs font-bold tracking-widest mt-0.5">/ {String(total).padStart(2, "0")}</div>
                </div>
              </div>
              {/* Progress bar */}
              <div className="flex gap-1.5 mt-4">
                {GALLERY.map((_, i) => (
                  <div key={i} className={`h-0.5 rounded-full transition-all duration-500 ${i === idx ? "bg-orange-400 flex-1" : "bg-white/25 flex-1"}`} />
                ))}
              </div>
            </div>
          </div>

          {/* Controls — fully outside image */}
          <div className="mt-5 flex flex-col gap-3">

            {/* Prev / Next row — always full width, buttons on edges */}
            <div className="flex items-center justify-between gap-3">
              <button onClick={goPrev}
                className="w-11 h-11 flex-shrink-0 rounded-full bg-white border border-gray-200 shadow-card flex items-center justify-center hover:bg-orange-400 hover:border-orange-400 hover:scale-110 transition-all duration-200 group"
                aria-label="Previous">
                <ChevronLeft className="w-5 h-5 text-gray-700 group-hover:text-white transition-colors" />
              </button>

              {/* Counter in middle */}
              <div className="text-sm font-black text-gray-400 tracking-widest">
                <span className="text-orange-500">{String(idx + 1).padStart(2, "0")}</span>
                <span className="mx-1 text-gray-300">/</span>
                {String(total).padStart(2, "0")}
              </div>

              <button onClick={goNext}
                className="w-11 h-11 flex-shrink-0 rounded-full bg-white border border-gray-200 shadow-card flex items-center justify-center hover:bg-orange-400 hover:border-orange-400 hover:scale-110 transition-all duration-200 group"
                aria-label="Next">
                <ChevronRight className="w-5 h-5 text-gray-700 group-hover:text-white transition-colors" />
              </button>
            </div>

            {/* Thumbnails — separate scrollable row */}
            <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1 w-full" style={{ scrollbarWidth: "none" }}>
              {GALLERY.map((g, i) => (
                <button key={g.label} onClick={() => goTo(i)}
                  className={`relative rounded-xl overflow-hidden flex-shrink-0 transition-all duration-300 ${
                    i === idx
                      ? "w-20 h-14 ring-2 ring-orange-400 ring-offset-2 ring-offset-[#fdf8f0] scale-105 shadow-md"
                      : "w-14 h-10 opacity-40 hover:opacity-80 hover:scale-105"
                  }`}
                  aria-label={g.label}>
                  <img src={g.src} alt={g.label} className="w-full h-full object-cover" />
                  {i === idx && <div className="absolute inset-0 bg-orange-400/15" />}
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
