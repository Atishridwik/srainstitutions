"use client";
import { useState, useEffect } from "react";
import { MapPin, Phone, Clock } from "lucide-react";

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

type FormType = "enroll" | "visit";

export default function ContactSection() {
  const [form, setForm] = useState({
    studentName: "", studentAge: "", parentName: "", mobile: "",
    address1: "", address2: "", postcode: "", message: "", type: "enroll" as FormType,
    visitDate: "", visitTime: "",
  });

  useEffect(() => {
    const handler = (e: Event) => {
      const type = (e as CustomEvent).detail as FormType;
      setForm(f => ({ ...f, type }));
    };
    window.addEventListener("set-contact-type", handler);
    return () => window.removeEventListener("set-contact-type", handler);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inquiryType = form.type === "enroll" ? "Enrollment Inquiry" : "Visit Booking";
    const text = `*New ${inquiryType} - SRA Little Buds Academy*\n\n*Student Name:* ${form.studentName}\n*Age of Student:* ${form.studentAge}\n*Parent/Guardian Name:* ${form.parentName}\n*Mobile:* ${form.mobile}${form.type === "visit" && form.visitDate ? `\n*Preferred Visit Date:* ${form.visitDate}` : ""}${form.type === "visit" && form.visitTime ? `\n*Preferred Visit Time:* ${form.visitTime}` : ""}\n*Address 1:* ${form.address1}\n*Address 2:* ${form.address2}\n*Postcode:* ${form.postcode}\n*Message:* ${form.message}`;
    window.open(`https://wa.me/919865875567?text=${encodeURIComponent(text)}`, "_blank");
    setForm({ studentName: "", studentAge: "", parentName: "", mobile: "", address1: "", address2: "", postcode: "", message: "", type: "enroll", visitDate: "", visitTime: "" });
  };

  const inp = "w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent text-sm transition-all bg-white";

  return (
    <section id="contact" className="py-24 bg-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="Get in Touch" title="Start Your Child's Journey" />

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Right: Visit Us card + Map */}
          <div className="contact-info space-y-6 lg:order-2">
            <div className="bg-white rounded-[1.5rem] p-6 shadow-card border border-gray-100 space-y-5">
              <h3 className="font-black text-lg text-gray-900">Visit Us</h3>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-pink-pastel rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-semibold mb-0.5">Address</div>
                  <div className="text-sm font-bold text-gray-800">24CQ+P57, Behind Kongu Mahal, Brindavan Garden, Sulur, Tamil Nadu – 641401</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-pastel rounded-xl flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-green-700" />
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-semibold mb-0.5">Phone</div>
                  <a href="tel:+919865875567" className="text-sm font-bold text-gray-800 hover:text-orange-500 transition-colors">098658 75567</a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-pastel rounded-xl flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-blue-700" />
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-semibold mb-0.5">Hours</div>
                  <div className="text-sm font-bold text-gray-800">Opens at 9:00 AM · Mon–Sat</div>
                </div>
              </div>
            </div>

            {/* Google Maps iframe */}
            <div className="rounded-[1.5rem] overflow-hidden shadow-card border border-gray-100 h-56">
              <iframe
                title="SRA Little Buds Academy Location"
                src="https://maps.google.com/maps?q=SRA+Little+Buds+Academy+Sulur+Tamil+Nadu&output=embed&z=17"
                width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a href="https://maps.app.goo.gl/E3xzamGiv67njx7AA" target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
              Open in Google Maps
            </a>
          </div>

          {/* Left: Form */}
          <div className="contact-form bg-white rounded-[1.5rem] shadow-card border border-gray-100 p-8 lg:order-1">
            {/* Type toggle */}
            <div className="flex gap-2 mb-6 p-1 bg-gray-100 rounded-xl">
              {(["enroll", "visit"] as FormType[]).map(t => (
                <button key={t} type="button" onClick={() => setForm(f => ({ ...f, type: t }))}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${form.type === t ? "bg-white shadow-card text-orange-500" : "text-gray-500 hover:text-gray-700"}`}>
                  {t === "enroll" ? "🎒 Enroll Child" : "📅 Book a Visit"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">Student Name *</label>
                  <input required value={form.studentName} onChange={e => setForm(f => ({ ...f, studentName: e.target.value }))} placeholder="Child's name" className={inp} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">Age *</label>
                  <input required value={form.studentAge} onChange={e => setForm(f => ({ ...f, studentAge: e.target.value }))} placeholder="e.g. 3 years" className={inp} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Parent / Guardian Name *</label>
                <input required value={form.parentName} onChange={e => setForm(f => ({ ...f, parentName: e.target.value }))} placeholder="Your full name" className={inp} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Mobile Number *</label>
                <input required type="tel" value={form.mobile} onChange={e => setForm(f => ({ ...f, mobile: e.target.value }))} placeholder="Your phone number" className={inp} />
              </div>

              {/* Date & Time — only for Book a Visit */}
              {form.type === "visit" && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">Preferred Visit Date *</label>
                    <input required type="date" value={form.visitDate}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={e => setForm(f => ({ ...f, visitDate: e.target.value }))} className={inp} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">Preferred Time *</label>
                    <select required value={form.visitTime} onChange={e => setForm(f => ({ ...f, visitTime: e.target.value }))}
                      className={inp}>
                      <option value="">Select time</option>
                      <option>8:00 AM</option>
                      <option>8:30 AM</option>
                      <option>9:00 AM</option>
                      <option>9:30 AM</option>
                      <option>10:00 AM</option>
                      <option>10:30 AM</option>
                      <option>11:00 AM</option>
                      <option>11:30 AM</option>
                      <option>12:00 PM</option>
                      <option>12:30 PM</option>
                      <option>1:00 PM</option>
                      <option>1:30 PM</option>
                      <option>2:00 PM</option>
                      <option>2:30 PM</option>
                      <option>3:00 PM</option>
                      <option>3:30 PM</option>
                      <option>4:00 PM</option>
                      <option>4:30 PM</option>
                      <option>5:00 PM</option>
                      <option>5:30 PM</option>
                      <option>6:00 PM</option>
                      <option>6:30 PM</option>
                      <option>7:00 PM</option>
                      <option>7:30 PM</option>
                      <option>8:00 PM</option>
                    </select>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">Address Line 1</label>
                  <input value={form.address1} onChange={e => setForm(f => ({ ...f, address1: e.target.value }))} placeholder="Street / Area" className={inp} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">Address Line 2</label>
                  <input value={form.address2} onChange={e => setForm(f => ({ ...f, address2: e.target.value }))} placeholder="City / Town" className={inp} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Postcode</label>
                <input value={form.postcode} onChange={e => setForm(f => ({ ...f, postcode: e.target.value }))} placeholder="PIN code" className={inp} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Message</label>
                <textarea rows={3} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Any questions or special requirements..." className={`${inp} resize-none`} />
              </div>
              <button type="submit"
                className="w-full py-3.5 text-sm font-black text-white rounded-full shadow-elevated hover:scale-[1.02] transition-transform"
                style={{ background: "linear-gradient(135deg, #c2410c, #f97316)" }}>
                📩 Send via WhatsApp
              </button>
              <p className="text-xs text-center text-gray-400">Your message will open in WhatsApp for a quick response.</p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
