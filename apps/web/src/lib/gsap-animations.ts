import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextPlugin } from "gsap/TextPlugin";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, TextPlugin);
}

export { gsap, ScrollTrigger, TextPlugin };

// ── Fade up on scroll ──
export function fadeUpOnScroll(selector: string, stagger = 0.15) {
  gsap.fromTo(
    selector,
    { opacity: 0, y: 60 },
    {
      opacity: 1,
      y: 0,
      duration: 0.9,
      stagger,
      ease: "power3.out",
      scrollTrigger: {
        trigger: selector,
        start: "top 85%",
        toggleActions: "play none none none",
      },
    }
  );
}

// ── Slide in from left ──
export function slideInLeft(selector: string) {
  gsap.fromTo(
    selector,
    { opacity: 0, x: -80 },
    {
      opacity: 1,
      x: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: selector,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    }
  );
}

// ── Slide in from right ──
export function slideInRight(selector: string) {
  gsap.fromTo(
    selector,
    { opacity: 0, x: 80 },
    {
      opacity: 1,
      x: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: selector,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    }
  );
}

// ── Scale pop ──
export function scalePop(selector: string, stagger = 0.1) {
  gsap.fromTo(
    selector,
    { opacity: 0, scale: 0.7 },
    {
      opacity: 1,
      scale: 1,
      duration: 0.6,
      stagger,
      ease: "back.out(1.7)",
      scrollTrigger: {
        trigger: selector,
        start: "top 85%",
        toggleActions: "play none none none",
      },
    }
  );
}

// ── Counter animation ──
export function animateCounter(el: HTMLElement, target: number, suffix = "") {
  gsap.fromTo(
    { val: 0 },
    { val: target,
      duration: 2,
      ease: "power2.out",
      onUpdate: function () {
        el.textContent = Math.round((this as any).targets()[0].val) + suffix;
      },
      scrollTrigger: {
        trigger: el,
        start: "top 85%",
        toggleActions: "play none none none",
      },
    }
  );
}
