"use client";

import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap-animations";

function makeST(el: Element, fromVars: gsap.TweenVars, toVars: gsap.TweenVars, triggerVars: ScrollTrigger.Vars) {
  return gsap.fromTo(el, fromVars, {
    ...toVars,
    scrollTrigger: {
      trigger: el,
      start: "top 88%",
      end: "top 15%",
      toggleActions: "play none none reverse",
      ...triggerVars,
    },
  });
}

export default function GsapInit() {
  useEffect(() => {
    // Kill all previous ScrollTriggers to avoid duplicates on re-mount
    ScrollTrigger.getAll().forEach(t => t.kill());
    gsap.killTweensOf("*");

    // ── Hero entrance ──
    const heroTl = gsap.timeline({ delay: 0.15 });
    heroTl
      .fromTo(".hero-badge",   { opacity: 0, y: -20 },          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" })
      .fromTo(".hero-title",   { opacity: 0, y: 50 },            { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, "-=0.3")
      .fromTo(".hero-desc",    { opacity: 0, y: 30 },            { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.5")
      .fromTo(".hero-btns",    { opacity: 0, y: 20 },            { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, "-=0.4")
      .fromTo(".hero-pills",   { opacity: 0, y: 15 },            { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, "-=0.3")
      .fromTo(".hero-image",   { opacity: 0, x: 80, scale: 0.95 }, { opacity: 1, x: 0, scale: 1, duration: 1, ease: "power3.out" }, "-=0.8")
      .fromTo(".hero-badge-kids",   { opacity: 0, scale: 0, rotation: -10 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2)" }, "-=0.3")
      .fromTo(".hero-badge-rating", { opacity: 0, scale: 0, rotation: 10 },  { opacity: 1, scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2)" }, "-=0.3");

    // ── Navbar logo ──
    gsap.fromTo(".nav-logo",
      { opacity: 0, scale: 0.5, rotation: -10 },
      { opacity: 1, scale: 1, rotation: 0, duration: 0.8, ease: "back.out(2)", delay: 0.1 });

    // ── Section headers ──
    gsap.utils.toArray<HTMLElement>(".section-header").forEach(el => {
      makeST(el, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" },
        { start: "top 85%", end: "top 20%" });
    });

    // ── About ──
    makeST(document.querySelector(".about-image")!, { opacity: 0, x: -70, rotation: -3 }, { opacity: 1, x: 0, rotation: 0, duration: 1, ease: "power3.out" }, { start: "top 80%" });
    makeST(document.querySelector(".about-content")!, { opacity: 0, x: 70 }, { opacity: 1, x: 0, duration: 1, ease: "power3.out" }, { start: "top 80%" });

    gsap.utils.toArray<HTMLElement>(".about-chip").forEach((el, i) => {
      makeST(el, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.4, delay: i * 0.08, ease: "back.out(2)" }, { start: "top 90%" });
    });
    gsap.utils.toArray<HTMLElement>(".about-stat").forEach((el, i) => {
      makeST(el, { opacity: 0, y: 30, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, delay: i * 0.1, ease: "back.out(1.5)" }, {});
    });

    // ── Programs ──
    gsap.utils.toArray<HTMLElement>(".program-card").forEach((el, i) => {
      makeST(el, { opacity: 0, y: 60, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, delay: i * 0.12, ease: "power3.out" }, {});
    });

    // ── Facilities ──
    gsap.utils.toArray<HTMLElement>(".facility-card").forEach((el, i) => {
      makeST(el, { opacity: 0, x: i % 2 === 0 ? -40 : 40, y: 20 }, { opacity: 1, x: 0, y: 0, duration: 0.7, delay: i * 0.1, ease: "power3.out" }, {});
    });

    // ── Testimonials ──
    gsap.utils.toArray<HTMLElement>(".testimonial-card").forEach((el, i) => {
      makeST(el, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.7, delay: i * 0.15, ease: "power3.out" }, {});
    });

    // ── Contact ──
    const cf = document.querySelector(".contact-form");
    const ci = document.querySelector(".contact-info");
    if (cf) makeST(cf, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 1, ease: "power3.out" }, { start: "top 80%" });
    if (ci) makeST(ci, { opacity: 0, x: 60 },  { opacity: 1, x: 0, duration: 1, ease: "power3.out" }, { start: "top 80%" });

    // Refresh after all triggers are set
    ScrollTrigger.refresh();

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return null;
}
