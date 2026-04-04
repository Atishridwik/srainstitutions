"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="text-center mb-16">
      <div className="inline-flex items-center gap-2 mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
        <span className="text-xs font-black uppercase tracking-[0.18em] text-orange-500">{eyebrow}</span>
        <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
      </div>
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 heading-accent pb-4">{title}</h2>
    </div>
  );
}

const TESTIMONIALS = [
  { quote: "The teaching methods here are amazing! My daughter loves going to school every day. The Montessori approach has made her so confident and curious.", name: "Priya Sharma", role: "Parent of Ananya, Age 4", initials: "PS", bg: "bg-yellow-pastel", border: "border-t-amber-300", rating: 5 },
  { quote: "Excellent Montessori environment. My son has grown so much since joining. The teachers are patient, caring, and truly dedicated to each child.", name: "Kavitha R.", role: "Parent of Arjun, Age 3", initials: "KR", bg: "bg-blue-pastel", border: "border-t-sky-300", rating: 4 },
  { quote: "Safe, clean, and such caring teachers. Best school in Sulur! My child comes home every day with something new she learned. Highly satisfied!", name: "Meena Krishnan", role: "Parent of Divya, Age 5", initials: "MK", bg: "bg-pink-pastel", border: "border-t-rose-300", rating: 5 },
  { quote: "My child learned so much through fun activities. The audio-visual room is a great touch. Highly recommended for all parents in the area!", name: "Lakshmi V.", role: "Parent of Rahul, Age 4", initials: "LV", bg: "bg-green-pastel", border: "border-t-emerald-300", rating: 4 },
  { quote: "The audio-visual learning approach is fantastic. Teachers are well-trained and the school has a wonderful, nurturing atmosphere for kids.", name: "Anitha S.", role: "Parent of Keerthana, Age 3", initials: "AS", bg: "bg-yellow-pastel", border: "border-t-amber-300", rating: 5 },
];

function StarRating({ count = 5 }: { count?: number }) {
  return (
    <div className="flex gap-0.5">
      {[0,1,2,3,4].map(i => (
        <Star key={i} className={`w-4 h-4 ${i < count ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}`} />
      ))}
    </div>
  );
}

export default function TestimonialsSection() {
  const [idx, setIdx] = useState(0);

  const desktopCards = [
    TESTIMONIALS[idx % TESTIMONIALS.length],
    TESTIMONIALS[(idx + 1) % TESTIMONIALS.length],
    TESTIMONIALS[(idx + 2) % TESTIMONIALS.length],
  ];

  const mobileCard = TESTIMONIALS[idx % TESTIMONIALS.length];

  return (
    <section id="testimonials" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="Parent Stories" title="Our Joyful Community" />

        {/* Rating row */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex items-center gap-4 bg-yellow-pastel rounded-2xl px-6 py-4 shadow-card">
            <div className="text-5xl font-black text-gray-900">4.7</div>
            <div>
              <StarRating count={5} />
              <p className="text-sm text-gray-600 font-semibold mt-1">Based on 71 Google Reviews</p>
            </div>
          </div>
        </div>

        {/* Desktop: 3-col cards */}
        <div className="hidden sm:grid sm:grid-cols-3 gap-6 mb-10">
          {desktopCards.map((t, i) => (
            <div key={i} className={`testimonial-card rounded-[1.5rem] p-6 border-t-4 ${t.border} bg-white shadow-card hover:shadow-elevated hover:-translate-y-1 transition-all`}>
              <div className="text-5xl font-black text-gray-100 leading-none mb-2">"</div>
              <StarRating count={t.rating} />
              <p className="mt-3 text-sm text-gray-600 leading-relaxed italic mb-5">"{t.quote}"</p>
              <div className={`inline-flex items-center gap-2.5 ${t.bg} rounded-full px-3 py-1.5`}>
                <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center font-black text-xs text-gray-700">{t.initials}</div>
                <div>
                  <div className="font-black text-gray-900 text-xs">{t.name}</div>
                  <div className="text-xs text-gray-500">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile: single card */}
        <div className="sm:hidden mb-8">
          <div className={`rounded-[1.5rem] p-6 border-t-4 ${mobileCard.border} bg-white shadow-card`}>
            <div className="text-5xl font-black text-gray-100 leading-none mb-2">"</div>
            <StarRating count={mobileCard.rating} />
            <p className="mt-3 text-sm text-gray-600 leading-relaxed italic mb-5">"{mobileCard.quote}"</p>
            <div className={`inline-flex items-center gap-2.5 ${mobileCard.bg} rounded-full px-3 py-1.5`}>
              <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center font-black text-xs text-gray-700">{mobileCard.initials}</div>
              <div>
                <div className="font-black text-gray-900 text-xs">{mobileCard.name}</div>
                <div className="text-xs text-gray-500">{mobileCard.role}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center items-center gap-3">
          <button
            onClick={() => setIdx(i => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
            className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-orange-400 hover:bg-orange-50 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === idx % TESTIMONIALS.length ? "bg-orange-500 w-4" : "bg-gray-300"}`}
            />
          ))}
          <button
            onClick={() => setIdx(i => (i + 1) % TESTIMONIALS.length)}
            className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-orange-400 hover:bg-orange-50 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
