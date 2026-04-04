const PROGRAMS = [
  { icon: "🎨", title: "Montessori Learning", age: "Ages 2–6", bg: "bg-yellow-pastel",
    desc: "Hands-on, child-led discovery with carefully designed Montessori materials that spark curiosity and build independence." },
  { icon: "🖥️", title: "Audio-Visual Teaching", age: "Ages 3–6", bg: "bg-blue-pastel",
    desc: "Engaging multimedia lessons that make concepts come alive through interactive screens, videos, and digital storytelling." },
  { icon: "🎯", title: "Activity-Based Learning", age: "Ages 2–5", bg: "bg-pink-pastel",
    desc: "Structured play activities designed to teach through experience—puzzles, games, art, and group projects." },
  { icon: "🧠", title: "Skills Development", age: "Ages 3–6", bg: "bg-green-pastel",
    desc: "Focused programs nurturing cognitive, social, emotional, and creative skills for holistic child development." },
];

export default function ProgramsSection() {
  return (
    <section id="programs" className="py-24 bg-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="section-header text-center mb-16">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
            <span className="text-xs font-black uppercase tracking-[0.18em] text-orange-500">What We Offer</span>
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 heading-accent pb-4">Explore Our Programs</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PROGRAMS.map((p, i) => (
            <div key={p.title} className={`program-card rounded-[1.5rem] p-6 shadow-card hover:shadow-elevated hover:-translate-y-1 transition-shadow ${p.bg}`}>
              <div className="text-4xl mb-4">{p.icon}</div>
              <div className="inline-block bg-white/70 text-xs font-bold text-gray-600 px-3 py-1 rounded-full mb-3">{p.age}</div>
              <h3 className="font-black text-lg text-gray-900 mb-2">{p.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">{p.desc}</p>
              <a href="#contact" className="text-sm font-bold text-orange-500 hover:text-orange-600 transition-colors">Learn More →</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
