"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

export const FAQ_DATA = [
  {
    q: "Where is SRA Little Buds Academy located?",
    a: "SRA Little Buds Academy is located at 24CQ+P57, Behind Kongu Mahal, Brindavan Garden, Sulur, Tamil Nadu – 641401. We are easily accessible from Sulur town and nearby areas of Coimbatore.",
  },
  {
    q: "What is the age group for admission at SRA Little Buds Academy?",
    a: "We accept children from 2 to 6 years of age. Our programs are designed for different age groups: Skills Development (Ages 2–6), Activity-Based Learning (Ages 2–5), Audio-Visual Teaching (Ages 3–6), and Montessori Learning (Ages 3–6).",
  },
  {
    q: "What curriculum does SRA Little Buds Academy follow?",
    a: "We follow an integrated Montessori curriculum combined with audio-visual teaching, activity-based learning, and skills development programs. Our approach is child-led, hands-on, and focused on holistic development.",
  },
  {
    q: "What are the school timings at SRA Little Buds Academy?",
    a: "SRA Little Buds Academy is open Monday to Saturday, starting at 9:00 AM. Please contact us at +91 98658 75567 for exact closing times and schedule details.",
  },
  {
    q: "How can I enroll my child at SRA Little Buds Academy?",
    a: "You can enroll your child by filling out the enrollment form on our website, calling us at +91 98658 75567, or visiting us directly at our campus in Sulur. We also offer free campus visits — book one through our contact form.",
  },
  {
    q: "Is SRA Little Buds Academy a safe environment for children?",
    a: "Yes, absolutely. Our campus is fully CCTV-monitored, child-proofed, and staffed with trained professionals at all times. Child safety is our top priority.",
  },
  {
    q: "What facilities does SRA Little Buds Academy offer?",
    a: "We offer Montessori classrooms, an indoor play area, outdoor playground, a dedicated audio-visual room with projector, safe and hygienic spaces, and a healthy meal policy.",
  },
  {
    q: "What is the Google rating of SRA Little Buds Academy?",
    a: "SRA Little Buds Academy is rated 4.7 out of 5 on Google, based on 71+ parent reviews. We are proud to be one of the highest-rated play schools in Sulur, Tamil Nadu.",
  },
  {
    q: "Is SRA Little Buds Academy Montessori certified?",
    a: "Yes, SRA Little Buds Academy is Montessori certified and follows an integrated Montessori curriculum. We are run by the Sree Arumugham Valliammal Educational and Charitable Trust, established in 2021.",
  },
  {
    q: "What is the contact number for SRA Little Buds Academy?",
    a: "You can reach SRA Little Buds Academy at +91 98658 75567. You can also contact us via WhatsApp for quick responses.",
  },
];

export default function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
            <span className="text-xs font-black uppercase tracking-[0.18em] text-orange-500">FAQ</span>
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 heading-accent pb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-500 text-sm mt-3">Everything parents ask about SRA Little Buds Academy</p>
        </div>

        <div className="space-y-3">
          {FAQ_DATA.map((item, i) => (
            <div
              key={i}
              className="border border-gray-100 rounded-2xl overflow-hidden shadow-card"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-orange-50 transition-colors"
              >
                <span className="font-bold text-sm text-gray-900 pr-4">{item.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-orange-400 flex-shrink-0 transition-transform duration-200 ${open === i ? "rotate-180" : ""}`}
                />
              </button>
              {open === i && (
                <div className="px-6 pb-5 text-sm text-gray-600 leading-relaxed border-t border-gray-50 pt-3 bg-orange-50/30">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
