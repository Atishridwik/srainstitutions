const FACILITIES = [
  { icon: "🏫", title: "Montessori Classrooms", iconBg: "bg-yellow-pastel",
    desc: "Spacious, well-equipped rooms with authentic Montessori learning materials." },
  { icon: "🎲", title: "Indoor Play Area", iconBg: "bg-blue-pastel",
    desc: "Safe indoor play zones with age-appropriate toys, puzzles, and games." },
  { icon: "🛝", title: "Outdoor Playground", iconBg: "bg-green-pastel",
    desc: "Designed outdoor play area with slides, swings, and open green spaces." },
  { icon: "🛡️", title: "Safe Environment", iconBg: "bg-pink-pastel",
    desc: "CCTV-monitored, child-proofed premises with trained staff at all times." },
  { icon: "🎬", title: "Audio-Visual Room", iconBg: "bg-blue-pastel",
    desc: "Dedicated AV room with projector and interactive screens for multimedia learning." },
  { icon: "🍱", title: "Hygienic Spaces", iconBg: "bg-yellow-pastel",
    desc: "Clean, sanitized spaces with proper ventilation and child-friendly furniture." },
];

export default function FacilitiesSection() {
  return (
    <section id="facilities" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="section-header text-center mb-16">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
            <span className="text-xs font-black uppercase tracking-[0.18em] text-orange-500">Our Campus</span>
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 heading-accent pb-4">World-Class Facilities</h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {FACILITIES.map((f) => (
            <div key={f.title} className="facility-card bg-white rounded-[1.5rem] p-6 border border-gray-100 shadow-card hover:shadow-elevated hover:-translate-y-1 transition-shadow flex items-start gap-4">
              <div className={`w-14 h-14 ${f.iconBg} rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 shadow-card`}>
                {f.icon}
              </div>
              <div>
                <h3 className="font-black text-lg text-gray-900 mb-1">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Healthy Meal Policy */}
        <div className="facility-card rounded-[1.5rem] bg-white p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-card border border-gray-100">
          <div className="w-14 h-14 bg-green-pastel rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">🥗</div>
          <div>
            <h3 className="font-black text-lg text-gray-900 mb-1">Healthy Meal Policy</h3>
            <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">
              We encourage nutritious home-packed meals and provide clean, hygienic eating spaces. Our staff ensures every child eats well and stays energized throughout the day.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
