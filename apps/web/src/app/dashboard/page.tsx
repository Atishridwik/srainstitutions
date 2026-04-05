"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@sra/ui/components/skeleton";
import { useAuthClient } from "@/components/use-auth-client";
import { MapPin, Phone, Clock, Star, GraduationCap, Shield, Users, BookOpen, Music, Palette, TreePine } from "lucide-react";

const highlights = [
  { icon: GraduationCap, label: "Montessori Curriculum", desc: "Integrated Montessori rooms with hands-on learning materials", color: "bg-orange-50 border-orange-200 text-orange-600" },
  { icon: BookOpen, label: "Audio-Visual Learning", desc: "Modern AV tools, animated stories & interactive displays", color: "bg-blue-50 border-blue-200 text-blue-600" },
  { icon: Shield, label: "Safe & Secure Campus", desc: "CCTV monitored, secure entry, trained staff at all times", color: "bg-green-50 border-green-200 text-green-600" },
  { icon: Users, label: "Trained Educators", desc: "Continuously trained teachers with child-first approach", color: "bg-purple-50 border-purple-200 text-purple-600" },
  { icon: Palette, label: "Arts & Activities", desc: "Creative arts, crafts, role play and group activities daily", color: "bg-pink-50 border-pink-200 text-pink-600" },
  { icon: TreePine, label: "Outdoor Play Area", desc: "Well-designed outdoor playground for active learning", color: "bg-teal-50 border-teal-200 text-teal-600" },
];

const gallery = [
  { src: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400&auto=format&fit=crop&q=80", label: "Montessori Room" },
  { src: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&auto=format&fit=crop&q=80", label: "Story Time" },
  { src: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&auto=format&fit=crop&q=80", label: "Art & Craft" },
  { src: "https://images.unsplash.com/photo-1472162072942-cd5147eb3902?w=400&auto=format&fit=crop&q=80", label: "Outdoor Play" },
];

export default function DashboardPage() {
  const router = useRouter();
  const { session, isLoading } = useAuthClient();

  useEffect(() => {
    if (!isLoading && !session) router.push("/auth/signin");
  }, [session, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <Skeleton className="h-48 w-full rounded-3xl" />
          <div className="grid grid-cols-3 gap-4">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!session) return null;

  const firstName = session.user?.name?.split(" ")[0] || "Parent";
  const joinDate = new Date(session.user?.createdAt || Date.now()).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(160deg, #fffbf0 0%, #fff8ee 50%, #f0f9ff 100%)" }}>

      {/* ── Hero banner ── */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #f97316 0%, #fb923c 50%, #fbbf24 100%)" }}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-10 w-32 h-32 bg-white rounded-full blur-2xl" />
          <div className="absolute bottom-0 right-20 w-48 h-48 bg-white rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-white text-center sm:text-left">
            <p className="text-orange-100 text-sm font-medium mb-1">Welcome back 👋</p>
            <h1 className="text-3xl sm:text-4xl font-black">Hello, {firstName}!</h1>
            <p className="text-orange-100 text-sm mt-1">Member since {joinDate}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="tel:+919865875567"
              className="px-5 py-2.5 bg-white text-orange-500 font-bold text-sm rounded-full hover:shadow-lg hover:scale-105 transition-all text-center"
            >
              📞 Call School
            </a>
            <a
              href="https://wa.me/919865875567?text=Hello%2C%20I%20have%20a%20query%20about%20SRA%20Little%20Buds%20Academy."
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-white/20 text-white font-bold text-sm rounded-full border border-white/40 hover:bg-white/30 transition-all text-center"
            >
              💬 WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">

        {/* ── Quick stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: "⭐", value: "4.7 / 5.0", label: "Google Rating", bg: "from-yellow-50 to-amber-50", border: "border-yellow-200" },
            { icon: "👨‍👩‍👧", value: "71+", label: "Parent Reviews", bg: "from-pink-50 to-rose-50", border: "border-pink-200" },
            { icon: "🧒", value: "170+", label: "Happy Kids", bg: "from-blue-50 to-indigo-50", border: "border-blue-200" },
            { icon: "🏫", value: "Est. 2021", label: "Since", bg: "from-green-50 to-emerald-50", border: "border-green-200" },
          ].map((s) => (
            <div key={s.label} className={`bg-gradient-to-br ${s.bg} border ${s.border} rounded-2xl p-4 text-center hover:shadow-md transition-shadow`}>
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="text-xl font-black text-gray-800">{s.value}</div>
              <div className="text-xs text-gray-500 font-medium mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── About school + profile ── */}
        <div className="grid lg:grid-cols-3 gap-6">

          {/* School info — spans 2 cols */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="relative h-52 sm:h-64">
              <img
                src="https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=900&auto=format&fit=crop&q=85"
                alt="SRA Little Buds Academy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              <div className="absolute bottom-4 left-5 text-white">
                <div className="text-lg font-black">SRA Little Buds Academy</div>
                <div className="text-xs text-white/80 mt-0.5">Premium Montessori Play School · Sulur, Tamil Nadu</div>
              </div>
              <div className="absolute top-4 right-4 bg-green-400 text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                ✓ Admissions Open
              </div>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-gray-600 text-sm leading-relaxed">
                SRA Little Buds Academy is a premium play school run by the{" "}
                <span className="font-semibold text-gray-800">Sree Arumugham Valliammal Educational and Charitable Trust</span>.
                We focus on making children understand concepts easily through advanced teaching methods.
                Our teachers undergo continuous training to maintain the highest standards of early childhood education.
              </p>
              <div className="grid sm:grid-cols-3 gap-3 text-sm">
                <div className="flex items-start gap-2 text-gray-600">
                  <MapPin className="w-4 h-4 text-pink-500 mt-0.5 flex-shrink-0" />
                  <span className="text-xs">Behind Kongu Mahal, Brindavan Garden, Sulur – 641401</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <a href="tel:+919865875567" className="text-xs hover:text-green-600 transition-colors">098658 75567</a>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-xs">Opens 9 AM · Mon–Sat</span>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1">
                {[1,2,3,4,5].map((i) => (
                  <Star key={i} className={`w-4 h-4 ${i <= 4 ? "fill-yellow-400 text-yellow-400" : "fill-yellow-200 text-yellow-200"}`} />
                ))}
                <span className="text-sm font-bold text-gray-800 ml-1">4.7</span>
                <span className="text-xs text-gray-400">(71 Google Reviews)</span>
              </div>
            </div>
          </div>

          {/* Profile card */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 flex items-center justify-center text-white text-xl font-black shadow-md">
                {(session.user?.name?.[0] || "U").toUpperCase()}
              </div>
              <div>
                <div className="font-bold text-gray-800">{session.user?.name || "User"}</div>
                <div className="text-xs text-gray-400">{session.user?.email}</div>
              </div>
            </div>
            <div className="space-y-3 flex-1">
              {[
                { label: "Account Status", value: "Active", valueClass: "text-green-600 font-semibold" },
                { label: "Email Verified", value: session.user?.emailVerified ? "✓ Verified" : "✗ Not Verified", valueClass: session.user?.emailVerified ? "text-green-600" : "text-red-500" },
                { label: "Member Since", value: joinDate, valueClass: "text-gray-700" },
              ].map((row) => (
                <div key={row.label} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <span className="text-xs text-gray-400 font-medium">{row.label}</span>
                  <span className={`text-xs font-semibold ${row.valueClass}`}>{row.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 p-3 bg-orange-50 rounded-2xl border border-orange-100 text-center">
              <div className="text-xs text-orange-700 font-semibold">👩 Women-Owned Business</div>
              <div className="text-[10px] text-orange-500 mt-0.5">Proudly serving Sulur since 2021</div>
            </div>
          </div>
        </div>

        {/* ── School highlights ── */}
        <div>
          <h2 className="text-xl font-extrabold text-gray-800 mb-5">Why Parents Love Us</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {highlights.map((h) => (
              <div key={h.label} className={`bg-gradient-to-br border rounded-2xl p-5 hover:shadow-md transition-all hover:-translate-y-0.5 ${h.color}`}>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center shadow-sm">
                    <h.icon className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-sm text-gray-800">{h.label}</span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">{h.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Photo gallery ── */}
        <div>
          <h2 className="text-xl font-extrabold text-gray-800 mb-5">Campus Gallery</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {gallery.map((g) => (
              <div key={g.label} className="relative rounded-2xl overflow-hidden aspect-square group shadow-sm hover:shadow-xl transition-all hover:scale-[1.02]">
                <img src={g.src} alt={g.label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-2 left-0 right-0 text-center text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">{g.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── CTA banner ── */}
        <div
          className="rounded-3xl p-8 sm:p-10 relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, #f97316, #fbbf24)" }}
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-white text-center sm:text-left">
              <h3 className="text-2xl font-extrabold mb-1">Ready to Enroll Your Child?</h3>
              <p className="text-orange-100 text-sm max-w-md">
                Join 170+ happy kids at SRA Little Buds Academy. Admissions are open now —
                book a free campus visit today!
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <a
                href="https://wa.me/919865875567?text=Hello%2C%20I%20want%20to%20enroll%20my%20child%20at%20SRA%20Little%20Buds%20Academy."
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3 bg-white text-orange-500 font-bold text-sm rounded-full hover:shadow-xl hover:scale-105 transition-all text-center"
              >
                🎒 Enroll Now
              </a>
              <a
                href="tel:+919865875567"
                className="px-7 py-3 bg-white/20 text-white font-bold text-sm rounded-full border border-white/40 hover:bg-white/30 transition-all text-center"
              >
                📞 Call Us
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
