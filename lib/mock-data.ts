import type {
  Session,
  Speaker,
  Exhibitor,
  Track,
  UserRole,
} from "@/src/types";

// Tracks based on typical Scope Summit themes
export const tracks: Track[] = [
  { id: "patient-recruitment", name: "Patient Recruitment & Retention", sessionCount: 8 },
  { id: "site-operations", name: "Site Operations & Management", sessionCount: 6 },
  { id: "decentralized-trials", name: "Decentralized Clinical Trials", sessionCount: 7 },
  { id: "regulatory", name: "Regulatory & Compliance", sessionCount: 5 },
  { id: "technology", name: "Technology & Innovation", sessionCount: 9 },
  { id: "diversity", name: "Diversity & Inclusion in Trials", sessionCount: 4 },
  { id: "data-analytics", name: "Data & Analytics", sessionCount: 6 },
  { id: "ai-ml", name: "AI & Machine Learning", sessionCount: 8 },
  { id: "patient-engagement", name: "Patient Engagement", sessionCount: 5 },
  { id: "sponsor-site", name: "Sponsor-Site Collaboration", sessionCount: 4 },
];

export const speakers: Speaker[] = [
  {
    id: "sp-1",
    name: "Dr. Sarah Chen",
    title: "Chief Medical Officer",
    company: "Novartis",
    bio: "Dr. Chen leads clinical development strategy with 20+ years in pharmaceutical research. She has pioneered patient-centric trial designs across oncology and rare diseases.",
    sessionIds: ["s-1", "s-5"],
  },
  {
    id: "sp-2",
    name: "Marcus Thompson",
    title: "VP of Site Operations",
    company: "IQVIA",
    bio: "Marcus oversees 500+ research sites globally, focusing on operational excellence and site performance optimization.",
    sessionIds: ["s-2"],
  },
  {
    id: "sp-3",
    name: "Dr. Elena Rodriguez",
    title: "Director of Patient Recruitment",
    company: "Pfizer",
    bio: "Elena has transformed patient recruitment strategies using digital-first approaches, achieving 40% faster enrollment across multiple therapeutic areas.",
    sessionIds: ["s-1", "s-3"],
  },
  {
    id: "sp-4",
    name: "James Park",
    title: "CEO",
    company: "TrialSpark",
    bio: "James founded TrialSpark to reimagine clinical trials through technology. Previously led product at Google Health.",
    sessionIds: ["s-4"],
  },
  {
    id: "sp-5",
    name: "Dr. Amara Okonkwo",
    title: "Head of Diversity in Research",
    company: "Merck",
    bio: "Dr. Okonkwo champions inclusive clinical trials, leading initiatives that increased underrepresented population enrollment by 60%.",
    sessionIds: ["s-6"],
  },
  {
    id: "sp-6",
    name: "Rachel Kim",
    title: "Chief Technology Officer",
    company: "Medidata",
    bio: "Rachel drives AI innovation in clinical trials, with a focus on predictive analytics and intelligent automation.",
    sessionIds: ["s-7", "s-8"],
  },
  {
    id: "sp-7",
    name: "Dr. Michael Foster",
    title: "Principal Investigator",
    company: "Mayo Clinic",
    bio: "A seasoned PI with expertise in cardiology trials, Dr. Foster has led 100+ studies and mentors the next generation of researchers.",
    sessionIds: ["s-2", "s-9"],
  },
  {
    id: "sp-8",
    name: "Lisa Wang",
    title: "VP of Regulatory Affairs",
    company: "AstraZeneca",
    bio: "Lisa navigates global regulatory landscapes, ensuring compliance while accelerating approval timelines.",
    sessionIds: ["s-10"],
  },
];

export const sessions: Session[] = [
  {
    id: "s-1",
    title: "The Future of Patient Recruitment: AI-Powered Strategies",
    description: "Explore how artificial intelligence is revolutionizing patient recruitment, from predictive modeling to automated screening. Learn practical implementation strategies from industry leaders.",
    track: "patient-recruitment",
    date: "2025-02-04",
    startTime: "09:00",
    endTime: "10:00",
    room: "Grand Ballroom A",
    speakers: ["Dr. Sarah Chen", "Dr. Elena Rodriguez"],
    speakerIds: ["sp-1", "sp-3"],
  },
  {
    id: "s-2",
    title: "Optimizing Site Performance: Metrics That Matter",
    description: "Deep dive into KPIs that drive site success. Discover benchmarking strategies and tools to improve enrollment rates and data quality.",
    track: "site-operations",
    date: "2025-02-04",
    startTime: "10:30",
    endTime: "11:30",
    room: "Conference Room 1",
    speakers: ["Marcus Thompson", "Dr. Michael Foster"],
    speakerIds: ["sp-2", "sp-7"],
  },
  {
    id: "s-3",
    title: "Digital-First Recruitment: Social Media & Beyond",
    description: "How to leverage digital channels effectively for patient outreach while maintaining compliance. Real-world case studies and ROI analysis.",
    track: "patient-recruitment",
    date: "2025-02-04",
    startTime: "14:00",
    endTime: "15:00",
    room: "Grand Ballroom B",
    speakers: ["Dr. Elena Rodriguez"],
    speakerIds: ["sp-3"],
  },
  {
    id: "s-4",
    title: "Building the Hybrid Trial: Balancing Remote & In-Person",
    description: "Practical frameworks for designing hybrid trials that maximize patient convenience without compromising data integrity.",
    track: "decentralized-trials",
    date: "2025-02-04",
    startTime: "15:30",
    endTime: "16:30",
    room: "Innovation Hub",
    speakers: ["James Park"],
    speakerIds: ["sp-4"],
  },
  {
    id: "s-5",
    title: "Patient-Centric Protocol Design",
    description: "Incorporating patient perspectives from the start. Learn methodologies for designing protocols that improve adherence and retention.",
    track: "patient-engagement",
    date: "2025-02-05",
    startTime: "09:00",
    endTime: "10:00",
    room: "Grand Ballroom A",
    speakers: ["Dr. Sarah Chen"],
    speakerIds: ["sp-1"],
  },
  {
    id: "s-6",
    title: "Achieving Diversity in Clinical Trials: A Roadmap",
    description: "Strategies for meaningful inclusion of underrepresented populations. Overcoming barriers and building trust with diverse communities.",
    track: "diversity",
    date: "2025-02-05",
    startTime: "10:30",
    endTime: "11:30",
    room: "Conference Room 2",
    speakers: ["Dr. Amara Okonkwo"],
    speakerIds: ["sp-5"],
  },
  {
    id: "s-7",
    title: "Machine Learning for Enrollment Prediction",
    description: "Technical deep dive into ML models that forecast enrollment timelines with 85%+ accuracy. Practical implementation guidance.",
    track: "ai-ml",
    date: "2025-02-05",
    startTime: "14:00",
    endTime: "15:00",
    room: "Tech Theater",
    speakers: ["Rachel Kim"],
    speakerIds: ["sp-6"],
  },
  {
    id: "s-8",
    title: "Real-World Data Integration in Clinical Trials",
    description: "Leveraging EHR, claims, and registry data to enhance trial design and accelerate recruitment.",
    track: "data-analytics",
    date: "2025-02-05",
    startTime: "15:30",
    endTime: "16:30",
    room: "Tech Theater",
    speakers: ["Rachel Kim"],
    speakerIds: ["sp-6"],
  },
  {
    id: "s-9",
    title: "The PI Perspective: What Sites Really Need",
    description: "Candid discussion on sponsor-site relationships, common pain points, and collaborative solutions for better trials.",
    track: "sponsor-site",
    date: "2025-02-06",
    startTime: "09:00",
    endTime: "10:00",
    room: "Grand Ballroom A",
    speakers: ["Dr. Michael Foster"],
    speakerIds: ["sp-7"],
  },
  {
    id: "s-10",
    title: "Global Regulatory Landscape: 2025 Update",
    description: "Navigate the latest regulatory changes across FDA, EMA, and emerging markets. Compliance strategies for multinational trials.",
    track: "regulatory",
    date: "2025-02-06",
    startTime: "10:30",
    endTime: "11:30",
    room: "Conference Room 1",
    speakers: ["Lisa Wang"],
    speakerIds: ["sp-8"],
  },
];

export const exhibitors: Exhibitor[] = [
  {
    id: "ex-1",
    company: "Medidata Solutions",
    booth: "A101",
    description: "Leading cloud platform for clinical research, powering 25,000+ trials annually with unified data and AI-driven insights.",
    category: "Technology",
    website: "https://www.medidata.com",
  },
  {
    id: "ex-2",
    company: "Veeva Systems",
    booth: "A105",
    description: "Industry cloud solutions for life sciences, including clinical data management and regulatory submissions.",
    category: "Technology",
    website: "https://www.veeva.com",
  },
  {
    id: "ex-3",
    company: "IQVIA",
    booth: "B201",
    description: "Global provider of clinical research services, commercial insights, and healthcare intelligence.",
    category: "CRO Services",
    website: "https://www.iqvia.com",
  },
  {
    id: "ex-4",
    company: "Signant Health",
    booth: "B210",
    description: "eCOA, eConsent, and patient engagement solutions designed to improve the trial experience.",
    category: "Patient Engagement",
    website: "https://www.signanthealth.com",
  },
  {
    id: "ex-5",
    company: "Science 37",
    booth: "C301",
    description: "Decentralized clinical trial solutions bringing research directly to patients through virtual visits.",
    category: "Decentralized Trials",
    website: "https://www.science37.com",
  },
  {
    id: "ex-6",
    company: "Delfa",
    booth: "C315",
    description: "AI-powered patient recruitment automation. Our agents handle prescreening, scheduling, and engagement 24/7.",
    category: "Patient Recruitment",
    website: "https://www.delfa.ai",
  },
  {
    id: "ex-7",
    company: "Clario",
    booth: "D401",
    description: "Endpoint technology solutions including imaging, cardiac safety, and respiratory assessments.",
    category: "Technology",
    website: "https://www.clario.com",
  },
  {
    id: "ex-8",
    company: "Advarra",
    booth: "D415",
    description: "IRB services, research compliance, and quality solutions for clinical research sites and sponsors.",
    category: "Regulatory & Compliance",
    website: "https://www.advarra.com",
  },
];

// Role options for onboarding
export const roleOptions: { value: UserRole; label: string; description: string }[] = [
  {
    value: "site_coordinator",
    label: "Site Coordinator",
    description: "I manage day-to-day trial operations at a research site",
  },
  {
    value: "study_manager",
    label: "Study Manager",
    description: "I oversee clinical studies for a sponsor or CRO",
  },
  {
    value: "sponsor_cro",
    label: "Sponsor / CRO",
    description: "I work in clinical operations at a pharma company or CRO",
  },
  {
    value: "vendor",
    label: "Technology Vendor",
    description: "I provide technology or services to clinical research",
  },
  {
    value: "other",
    label: "Other",
    description: "I have a different role in clinical research",
  },
];

// Suggested chat questions based on role
export const suggestedQuestions: Record<UserRole, string[]> = {
  site_coordinator: [
    "Which sessions focus on improving site operations?",
    "Are there talks about reducing coordinator burnout?",
    "What exhibitors offer patient scheduling tools?",
  ],
  study_manager: [
    "What sessions cover enrollment optimization?",
    "Which speakers discuss sponsor-site collaboration?",
    "Are there decentralized trial case studies?",
  ],
  sponsor_cro: [
    "What AI/ML sessions are most relevant for clinical ops?",
    "Which exhibitors specialize in patient recruitment?",
    "Are there sessions on diversity in trials?",
  ],
  vendor: [
    "What are the top challenges sites face today?",
    "Which sessions discuss technology adoption?",
    "Who are the key decision-makers attending?",
  ],
  other: [
    "What are the must-attend sessions this year?",
    "Who are the keynote speakers?",
    "What's new in clinical trial technology?",
  ],
};

// Helper to get unique dates from sessions
export function getSessionDates(): string[] {
  const dates = [...new Set(sessions.map((s) => s.date))];
  return dates.sort();
}

// Helper to get unique categories from exhibitors
export function getExhibitorCategories(): string[] {
  const categories = [...new Set(exhibitors.map((e) => e.category))];
  return categories.sort();
}

// Helper to get unique companies from speakers
export function getSpeakerCompanies(): string[] {
  const companies = [...new Set(speakers.map((s) => s.company))];
  return companies.sort();
}
