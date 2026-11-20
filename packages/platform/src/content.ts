export const PUBLIC_ORIGIN = "https://srainternational.srainstitutions.in";
export const ADMIN_ORIGIN = "https://admin.srainternational.srainstitutions.in";
export const sectionIds = [
  "home",
  "campus",
  "why-sra",
  "academics",
  "student-life",
  "care",
  "vision",
  "school-day",
  "admission-enquiry",
  "contact",
] as const;
export const settings = {
  availableClasses: [1, 2, 3, 4, 5, 6, 7],
  name: "SRA International School",
  tagline: "Success Through Endeavour",
  academicYear: "2027–28",
  admissionStatus: "Admission Enquiries Open",
  phone: "",
  whatsapp: "",
  email: "",
  mapUrl: "",
  provisionalPhone: "+91 98658 75567",
  contactVerified: false,
  address:
    "SF No. 118/6A1, Ondiveeran Thottam, Sengathurai, Sulur – 641401, Coimbatore, Tamil Nadu, India.",
  schoolHours: "8:30 AM – 3:15 PM",
  openingTime: "08:30",
  dismissalTime: "15:15",
  lunchPolicy:
    "Lunch is compulsory for all students and carries a separate additional charge.",
  campusVisits: false,
  afterSchool: false,
  maintenance: false,
  socialLinks: [] as string[],
};
export const facilities = [
  "Smart classrooms",
  "Science laboratory",
  "Computer laboratory",
  "Library",
  "Outdoor playground",
  "Robotics and STEM laboratory",
  "Art and craft room",
  "Dance room",
  "Dedicated sports grounds",
  "CCTV security",
  "Medical and first aid facilities",
  "School transport",
  "Purified drinking water",
];
export const stages = [
  {
    title: "Foundation Years",
    subtitle: "Classes 1–2",
    description:
      "Build confidence in reading, communication, numeracy and classroom routines through structured teaching and practical activities.",
  },
  {
    title: "Discovery Years",
    subtitle: "Classes 3–5",
    description:
      "Strengthen core concepts with assignments, classroom discussions, projects and regular assessments.",
  },
  {
    title: "Exploration Years",
    subtitle: "Classes 6–7",
    description:
      "Develop independent thinking and deeper conceptual understanding through examinations, projects and collaborative learning.",
  },
];
export const approach = [
  "Structured Classroom Learning",
  "Smart Learning Resources",
  "Hands-on Activities & Projects",
  "Continuous Assessments",
  "Conceptual Understanding",
  "Holistic Development",
];
export const categories = [
  {
    title: "Sports & Fitness",
    items: "Sports · Yoga · Karate · Skating",
    image: "international-sports",
    description:
      "Planned opportunities for movement, teamwork and confidence, supported by separate dedicated sports grounds.",
  },
  {
    title: "Arts & Expression",
    items: "Art and craft · Dance · Music · Public speaking",
    image: "activities",
    description:
      "Planned creative opportunities to explore ideas and develop expression. The programme will reflect student and parent interests.",
  },
  {
    title: "Technology & Skills",
    items: "Robotics · Coding · Chess",
    image: "international-robotics",
    description:
      "Planned opportunities for problem solving, logical thinking and hands-on discovery.",
  },
];
export const services = [
  {
    title: "School transport",
    subtitle: "From home to school.",
    description:
      "School transport is planned. Contact the admissions team to discuss routes and availability.",
    image: "front",
  },
  {
    title: "CCTV & campus security",
    subtitle: "Thoughtfully planned care.",
    description:
      "CCTV and campus security are planned as part of the upcoming school infrastructure.",
    image: "side",
  },
  {
    title: "Medical support & first aid",
    subtitle: "Care when it matters.",
    description:
      "Medical support and first aid facilities are planned for student wellbeing.",
    image: "front",
  },
  {
    title: "Purified drinking water",
    subtitle: "Everyday essentials.",
    description:
      "Purified drinking water is planned for students throughout the school day.",
    image: "side",
  },
  {
    title: "Compulsory lunch service",
    subtitle: "A shared lunch, every day.",
    description: settings.lunchPolicy,
    image: "lunch",
  },
  {
    title: "After-school activities",
    subtitle: "More room to explore.",
    description:
      "Enrichment opportunities are planned. Specific activities, availability and timings will be confirmed before publication.",
    image: "activities",
  },
];
export const schedule = [
  {
    title: "Arrival & Welcome",
    time: "8:30 AM",
    start: "08:30",
    image: "arrival",
  },
  {
    title: "Class Learning",
    time: "9:00 AM – 11:00 AM",
    start: "09:00",
    image: "learning",
  },
  {
    title: "Activities & Clubs",
    time: "11:00 AM – 12:00 PM",
    start: "11:00",
    image: "activities",
  },
  {
    title: "Play Time",
    time: "12:00 PM – 12:30 PM",
    start: "12:00",
    image: "play",
  },
  {
    title: "Lunch & Rest",
    time: "12:30 PM – 1:15 PM",
    start: "12:30",
    image: "lunch",
  },
  {
    title: "Afternoon Learning",
    time: "After lunch",
    start: "13:15",
    image: "learning",
  },
  {
    title: "Wrap Up & Home Time",
    time: "3:15 PM",
    start: "15:15",
    image: "home-time",
  },
];
const faqRows = [
  [
    "Admissions",
    "When will SRA International School open?",
    "The school is preparing to open in the academic year 2027–28. The campus is currently under construction.",
  ],
  [
    "Admissions",
    "Which classes will the school offer?",
    "The initial offering is Classes 1–7 for 2027–28.",
  ],
  [
    "Academics",
    "Which curriculum will the school follow?",
    "The school follows a planned CBSE curriculum with structured classroom teaching supported by modern educational resources.",
  ],
  [
    "Academics",
    "Is the school officially CBSE affiliated?",
    "CBSE affiliation application is in progress. The school does not currently claim official CBSE affiliation.",
  ],
  [
    "Admissions",
    "How can I register my interest for admission?",
    "Complete the admission enquiry form. A reference is issued only after your enquiry has been stored successfully. An enquiry does not confirm admission.",
  ],
  [
    "Academics",
    "What is the maximum class strength?",
    "The planned maximum class strength is 30 students per classroom.",
  ],
  [
    "Campus & services",
    "What are the regular school timings?",
    `Regular school hours are ${settings.schoolHours}. Wrap-up and home time is 3:15 PM.`,
  ],
  [
    "Admissions",
    "Can students from any school enquire?",
    "Yes. Enquiries are welcome from families of students from all schools through the same enquiry process.",
  ],
  [
    "Academics",
    "What academic facilities are planned?",
    facilities.slice(0, 8).join(", ") +
      ". Facilities remain planned until operational.",
  ],
  [
    "Campus & services",
    "How large is the academic campus?",
    "The main academic campus is 2.57 acres.",
  ],
  [
    "Campus & services",
    "Are dedicated sports grounds available?",
    "Dedicated sports grounds of 2.4 acres are planned separately, a few metres from the academic campus. These are not one continuous campus.",
  ],
  [
    "Campus & services",
    "Will school transport be available?",
    "School transport is planned. Please contact the admissions team to discuss routes and availability.",
  ],
  ["Campus & services", "Is school lunch compulsory?", settings.lunchPolicy],
  [
    "Campus & services",
    "Is lunch charged separately?",
    "Yes. Compulsory lunch carries an additional charge. Please enquire for details.",
  ],
  [
    "Campus & services",
    "What extracurricular activities are planned?",
    "Sports, yoga, karate, skating, chess, dance, music, public speaking, coding, robotics and competitions are planned. The final programme will reflect student and parent interests.",
  ],
  [
    "Academics",
    "Will the school expand to Class 12?",
    "Progressive expansion up to Class 12 is a long-term plan, subject to applicable approvals and institutional development. No opening dates for higher grades are confirmed.",
  ],
  [
    "Campus & services",
    "Can parents visit the campus?",
    "The campus is under development. Please request a consultation; any visit requires confirmation from the school.",
  ],
  [
    "Admissions",
    "How can parents enquire about school fees?",
    "Please use the admission enquiry form to ask the admissions team about fees. Fees are not published on this website.",
  ],
  [
    "Campus & services",
    "What safety and medical services are planned?",
    "CCTV, campus security, medical support, first aid and purified drinking water are planned.",
  ],
  [
    "Admissions",
    "When will admissions formally begin?",
    "Admission enquiries are open for 2027–28. Formal admission dates will be announced once confirmed.",
  ],
];
export const faqs = faqRows.map(([category, question, answer], i) => ({
  id: `faq-${i + 1}`,
  category,
  question,
  answer,
  published: true,
  order: i,
}));
export type ContentItem = {
  title: string;
  description: string;
  subtitle: string;
  image: string;
};
export type Section = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  image: string;
  alt: string;
  buttonLabel: string;
  buttonHref: string;
  items?: ContentItem[];
  features?: ContentItem[];
};
export const sections: Section[] = [
  {
    id: "home",
    eyebrow: "Opening Academic Year 2027–28",
    title: "Inspiring Minds.\nBuilding Futures.",
    body: "A new chapter in education, where strong academic foundations, individual attention and thoughtfully designed infrastructure come together.",
    image: "/images/campus/front-1440.webp",
    alt: "Architectural visualization of the upcoming SRA International School",
    buttonLabel: "Enquire Now",
    buttonHref: "/admission-enquiry",
  },
  {
    id: "campus",
    eyebrow: "Campus & Infrastructure",
    title: "Spaces, Purposefully\nDesigned.",
    body: "A 2.57-acre academic campus and separate 2.4-acre dedicated sports grounds.",
    image: "/images/campus/front-1440.webp",
    alt: "Front elevation architectural visualization",
    buttonLabel: "Explore campus",
    buttonHref: "/campus",
  },
  {
    id: "why-sra",
    eyebrow: "Why SRA International?",
    title: "Built Around\nEvery Child.",
    body: "A learning environment where individual attention, strong values and modern resources come together to help every child grow with confidence.",
    image: "/images/campus/international-classroom.webp",
    alt: "Illustrative image of guided classroom learning with place-value counters",
    buttonLabel: "Learn More",
    buttonHref: "/about",
  },
  {
    id: "academics",
    eyebrow: "Academics",
    title: "Strong Foundations.\nProgressive Learning.",
    body: "SRA International School will offer primary and middle school education in Sengathurai, Sulur, Coimbatore. Structured classroom learning will build knowledge, skills and character across Classes 1–7.",
    image: "/images/campus/classroom.webp",
    alt: "Illustrative classroom learning image",
    buttonLabel: "Explore academics",
    buttonHref: "/academics",
  },
  {
    id: "student-life",
    eyebrow: "Sports & Beyond Academics",
    title: "Space to Play.\nFreedom to Discover.",
    body: "Planned opportunities to explore interests, build confidence and learn together.",
    image: "/images/campus/play.webp",
    alt: "Illustrative sports activity",
    buttonLabel: "Student life",
    buttonHref: "/student-life",
  },
  {
    id: "care",
    eyebrow: "Care, Safety & Convenience",
    title: "Care in every detail.",
    body: "Thoughtfully planned services that support children’s wellbeing and make school life easier for families.",
    image: "/images/campus/front-1440.webp",
    alt: "Campus architectural visualization",
    buttonLabel: "Enquire about services",
    buttonHref: "/admission-enquiry",
  },
  {
    id: "vision",
    eyebrow: "Our Vision & Future",
    title: "Growing Today.\nLeading Tomorrow.",
    body: "Opening in 2027–28 with Classes 1–7, SRA International School is preparing strong foundations for a long-term commitment to education.",
    image: "/images/campus/front-1440.webp",
    alt: "Upcoming campus architectural visualization",
    buttonLabel: "Discover Our Vision",
    buttonHref: "/about",
  },
  {
    id: "school-day",
    eyebrow: "A Day at SRA International",
    title: "A Well-Balanced\nSchool Day",
    body: "A thoughtfully planned day that blends learning, creativity, play and life skills.",
    image: "/images/campus/student.webp",
    alt: "Illustrative student image",
    buttonLabel: "Explore student life",
    buttonHref: "/student-life",
  },
  {
    id: "admission-enquiry",
    eyebrow: "Admission Enquiry",
    title: "Begin Your SRA Journey.",
    body: "Register your interest for the 2027–28 academic year and connect with our admissions team for programme details, school experience and next steps.",
    image: "/images/campus/front-1440.webp",
    alt: "Campus under development — architectural visualization",
    buttonLabel: "Register Interest",
    buttonHref: "/admission-enquiry",
  },
  {
    id: "contact",
    eyebrow: "FAQs & Contact",
    title: "How can we help?",
    body: "Everything you need to know about our upcoming school, admissions and the next steps in your child’s education.",
    image: "",
    alt: "",
    buttonLabel: "View all FAQs",
    buttonHref: "/faq",
  },
];
sections.find((s) => s.id === "academics")!.items = stages.map((s) => ({
  ...s,
  image: "",
}));
sections.find((s) => s.id === "care")!.items = services.map((s) => ({ ...s }));
sections.find((s) => s.id === "student-life")!.items = categories.map((s) => ({
  title: s.title,
  subtitle: s.items,
  description: s.description,
  image: s.image,
}));
export const whyFeatures = [
  ["Individual Attention", "A maximum of 30 students per class."],
  ["Quality Teaching", "Structured teaching supported by modern resources."],
  ["Modern Infrastructure", "Thoughtfully planned learning spaces."],
  ["Expansive Campus", "Academic campus and separate sports grounds."],
  ["Beyond Academics", "Planned opportunities in sports, arts and skills."],
].map(([title, description]) => ({
  title,
  description,
  subtitle: "",
  image: "",
}));
export const visionMilestones = [
  ["2027–28 Launch", "Classes 1–7"],
  ["Steady Growth", "Additional grades introduced progressively"],
  ["Long-Term Vision", "Planned expansion up to Class 12"],
].map(([title, description]) => ({
  title,
  description,
  subtitle: "",
  image: "",
}));
export const coreValues = [
  "Academic Excellence",
  "Character & Values",
  "Holistic Development",
].map((title) => ({
  title,
  description:
    "A thoughtful foundation for learning, responsibility and personal growth.",
  subtitle: "",
  image: "",
}));
sections.find((s) => s.id === "why-sra")!.items = whyFeatures;
sections.find((s) => s.id === "academics")!.features = approach.map(
  (title) => ({ title, description: "", subtitle: "", image: "" }),
);
sections.find((s) => s.id === "campus")!.features = facilities.map((title) => ({
  title,
  description: "Planned facility",
  subtitle: "",
  image: "",
}));
sections.find((s) => s.id === "vision")!.items = visionMilestones;
sections.find((s) => s.id === "vision")!.features = coreValues;
export type Settings = typeof settings;
export type Snapshot = {
  settings: Settings;
  sections: Section[];
  faqs: typeof faqs;
  schedule: typeof schedule;
  resources: Record<string, PublicItem[]>;
  media?: import("./website-media").ImageSlot[];
  searchUpdatedAt?: string;
};
export type PublicItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
  alt: string;
  published: boolean;
  order: number;
};
export const snapshot: Snapshot = {
  settings,
  sections,
  faqs,
  schedule,
  resources: {},
};
