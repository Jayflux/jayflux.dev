export interface ExperienceItem {
  id: string;
  period: string;
  duration: string;
  role: string;
  organization: string;
  location: string;
  badge: string;
  summary: string;
  highlights: string[];
  tech: string[];
}

export interface MilestonePin {
  id: string;
  date: string;
  title: string;
  subtitle: string;
  color: string;
  x: number;
  z: number;
}

export interface ProjectScreenshot {
  src: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  period: string;
  /** What Najwan personally did on the project (shown in the work meta line). */
  role?: string;
  /** Short shipping state, e.g. "Live" or "Open source". */
  status?: string;
  description: string;
  highlights: string[];
  tags: string[];
  metricLabel: string;
  metricValue: string;
  url?: string;
  repoUrl?: string;
  screenshots?: ProjectScreenshot[];
  videoSrc?: string;
  videoPoster?: string;
  videoLabel?: string;
  videoUrl?: string;
}

export interface CredentialItem {
  id: string;
  title: string;
  issuer: string;
  type: "Certification" | "Award" | "Scholarship";
  meta: string;
  description: string;
  tags: string[];
}

export const PROFILE = {
  brand: "jayflux.dev",
  firstName: "MUHAMAD",
  lastName: "NAJWAN",
  fullName: "Muhamad Najwan",
  handle: "@Jayflux",
  roleLine: "Full-Stack Engineer & Informatics Undergraduate",
  availability: "Available for work",
  openTo: "Open to opportunities",
  location: "Jakarta Utara, Indonesia",
  fullAddress: "Jakarta Utara, DKI Jakarta, 14350",
  timezone: "Asia/Jakarta",
  email: "muhamadnajwan20@gmail.com",
  phone: "+62 818 0892 7665",
  github: "https://github.com/Jayflux",
  linkedin: "https://www.linkedin.com/in/mnajwannn/",
  cvUrl: "/CV-Muhamad-Najwan.pdf",
  aboutHeadline: "Building production web systems, from Figma to PostgreSQL",
  aboutNarrative:
    "Final-year Informatics undergraduate at UPN \"Veteran\" Jakarta (GPA 3.90/4.00) with hands-on full-stack experience shipping production web applications using Next.js 16, React 19, TypeScript, Node.js, Express, and PostgreSQL.",
  aboutNarrativeSecondary:
    "Skilled in translating Figma UI/UX prototypes into responsive interfaces, designing structured RESTful APIs, optimizing database queries, and maintaining clear technical documentation (PRD, ERD & system architecture).",
  aboutQuote: "From Figma prototypes to atomic database transactions",
  communities: [
    { label: "CircleAnakUPN", detail: "Team Manager & Lead Product Engineer" },
    { label: "KSM Multimedia UPNVJ", detail: "Head of Graphic Design Division" },
    { label: "GenBi UPNVJ", detail: "Generasi Baru Indonesia Awardee" },
    { label: "CREATORS at EBIFEST", detail: "3rd Place National Business Idea" },
  ],
  stats: [
    { value: "3.90", label: "GPA / 4.00 · UPNVJ", icon: "graduation" as const },
    { value: "24+", label: "REST APIs shipped", icon: "server" as const },
    { value: "~20", label: "Brand partners", icon: "users" as const },
  ],
};

export const CAPABILITIES = [
  {
    title: "Full-Stack Web Engineering",
    description:
      "Production apps with Next.js 16 (App Router), React, TypeScript, Tailwind CSS v4, shadcn/ui, and Radix UI.",
    icon: "code" as const,
  },
  {
    title: "Backend & Data Integrity",
    description:
      "24+ RESTful APIs via Node.js, Express, Prisma ORM 6.19, PostgreSQL (Supabase), PgBouncer pooling, and atomic transactions.",
    icon: "database" as const,
  },
  {
    title: "UI/UX & Graphic Design",
    description:
      "Translating Figma prototypes into responsive products; led the Graphic Design Division and mentored junior designers at UPNVJ.",
    icon: "palette" as const,
  },
  {
    title: "Automation & Architecture",
    description:
      "Telegram Bot API workflows, Vercel Cron pipelines, Hamilton-Hare payout math, Zod 4 validation, and PRD/ERD docs.",
    icon: "terminal" as const,
  },
];

export const NOW_ITEMS = [
  {
    label: "Studying",
    title: "Final-year Informatics at UPN \"Veteran\" Jakarta (GPA 3.90/4.00)",
    icon: "graduation" as const,
  },
  {
    label: "Building",
    title: "CAU Tools: TikTok campaign tracking, team payouts, and PDF reports",
    icon: "hammer" as const,
  },
  {
    label: "Leading",
    title: "Team operations & ~20 brand partner collaborations at CircleAnakUPN",
    icon: "users" as const,
  },
  {
    label: "Exploring",
    title: "AI pricing intelligence (CREATORS), Flutter (BLOC, Hive) & Swift macOS apps",
    icon: "sparkles" as const,
  },
];

export const JOURNEY_MILESTONES: MilestonePin[] = [
  {
    id: "upnvj-2023",
    date: "Aug 2023",
    title: "Started Informatics at UPNVJ",
    subtitle: "Enrolled in S1 Informatics at Universitas Pembangunan Nasional \"Veteran\" Jakarta (GPA 3.90/4.00).",
    color: "#3b82f6",
    x: 0.18,
    z: 0.85,
  },
  {
    id: "circleanakupn-2024",
    date: "Nov 2024",
    title: "Team Manager at CircleAnakUPN",
    subtitle: "Led internal operations and ~20 brand partner collaborations with TikTok Studio analytics.",
    color: "#06b6d4",
    x: 0.34,
    z: 0.72,
  },
  {
    id: "ksm-2025",
    date: "Feb 2025",
    title: "Head of Graphic Design Division",
    subtitle: "KSM Multimedia UPNVJ. Mentored junior designers and tracked the division's work in Jira.",
    color: "#a855f7",
    x: 0.56,
    z: 0.58,
  },
  {
    id: "tiktok-dash-2025",
    date: "May 2025",
    title: "Lead Product Engineer (Full-Stack)",
    subtitle: "Started building CAU Tools, an internal app for TikTok campaigns and team revenue sharing.",
    color: "#22c55e",
    x: 0.44,
    z: 0.43,
  },
  {
    id: "kimia-farma-2025",
    date: "Aug 2025",
    title: "IT Development Intern",
    subtitle: "Kimia Farma Diagnostika. Built the SAFE Telegram bot and maintained the company website.",
    color: "#f43f5e",
    x: 0.66,
    z: 0.31,
  },
  {
    id: "ebifest-genbi-2025",
    date: "2025",
    title: "EBIFEST 3rd Place & GenBi Awardee",
    subtitle: "Led CREATORS (AI pricing platform) to National 3rd Place & earned GenBi Scholarship.",
    color: "#f59e0b",
    x: 0.38,
    z: 0.19,
  },
  {
    id: "next-2026",
    date: "2026 →",
    title: "Production Full-Stack & Graduation",
    subtitle: "Final-year Informatics thesis, scalable web & macOS apps, and next software engineering chapter.",
    color: "#eab308",
    x: 0.72,
    z: 0.1,
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "tiktok-dashboard",
    period: "May 2025 - Present",
    duration: "Ongoing",
    role: "Lead Product Engineer (Full-Stack)",
    organization: "CAU Tools at CircleAnakUPN",
    location: "Jakarta · Hybrid",
    badge: "Full-stack",
    summary:
      "Built CAU Tools, the internal app the team uses to run TikTok campaigns, track how each video performs, and split campaign revenue between the people who made it. Next.js 16 and Prisma on Supabase PostgreSQL, pooled through PgBouncer.",
    highlights: [
      "Wrote the payout engine behind the team Contribution Plan. It weighs 13 production stages, splits production costs across several people or vendors, and rounds with the Largest Remainder (Hamilton-Hare) method, so shares always total exactly 100% and the Rupiah amounts never drift by Rp 1.",
      "Replaced 2 to 3 hours of manual reporting per campaign with PDFs rendered on the server and streamed over HTTP (@react-pdf/renderer): proposals, campaign reports, and contribution plans.",
      "Put every API route behind one withAuth() permission matrix for ADMIN, EDITOR, and VIEWER, added server-side page guards, and stripped prices and internal notes from what VIEWER accounts receive. Admins can deactivate a user or force a password reset, and that user's session stops working within 60 seconds.",
      "Stored TikTok stats as append-only video snapshots, collected by a swappable scraper (mock, TikAPI, or CSV) on Vercel Cron with exponential backoff. Moved dashboard queries into Server Components, fixed Prisma P2028 transaction timeouts during a 77-file security and UX audit, and wrote 7 Vitest suites for permissions, redaction, and session revocation.",
    ],
    tech: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Prisma",
      "Supabase PostgreSQL",
      "PgBouncer",
      "NextAuth v5",
      "@react-pdf/renderer",
      "Vercel Cron",
      "Vitest",
    ],
  },
  {
    id: "kimia-farma",
    period: "Aug 2025 - Dec 2025",
    duration: "5 mos",
    role: "IT Development Intern",
    organization: "Kimia Farma Diagnostika",
    location: "Jakarta",
    badge: "Internship",
    summary:
      "Built internal workflow automation and maintained end-to-end corporate web systems in collaboration with IT and communication teams.",
    highlights: [
      "Developed an automated Telegram bot for the internal SAFE program using Node.js and Telegram Bot API, streamlining internal communication and improving employee engagement.",
      "Maintained and enhanced the company website end-to-end across frontend and backend layers, performing debugging and optimization for stable performance.",
      "Collaborated cross-functionally with IT and communication teams to design digital assets and deliver internal campaign features on schedule.",
    ],
    tech: ["Node.js", "Telegram Bot API", "Full-Stack Web", "Debugging", "Digital Assets"],
  },
  {
    id: "circleanakupn-manager",
    period: "Nov 2024 - Present",
    duration: "Ongoing",
    role: "Team Manager & Talent",
    organization: "CircleAnakUPN",
    location: "Jakarta",
    badge: "Leadership",
    summary:
      "Managing internal operations, external brand partnerships, and data-informed content performance evaluations.",
    highlights: [
      "Led internal team operations and collaborated with campus organizations and ~20 external brand partners with strong coordination and time management.",
      "Evaluated content performance using TikTok Studio analytics and data scraping workflows to translate audience data into actionable product and content improvements.",
    ],
    tech: ["Operations", "Brand Partnerships", "TikTok Studio Analytics", "Data Scraping"],
  },
  {
    id: "ksm-multimedia",
    period: "Feb 2025 - Feb 2026",
    duration: "1 yr",
    role: "Head of Graphic Design Division",
    organization: "KSM Multimedia UPNVJ",
    location: "Jakarta",
    badge: "Organization",
    summary:
      "Directed visual design standards, talent development, and sprint-based task delivery for the campus multimedia organization.",
    highlights: [
      "Led the professional development program for the Graphic Design Division and mentored junior designers on best practices and skill growth.",
      "Organized tasks and monitored project timelines using Jira to ensure on-time delivery and efficient team coordination.",
    ],
    tech: ["Design Leadership", "Mentorship", "Figma", "Jira"],
  },
];

export const EDUCATION = {
  institution: "Universitas Pembangunan Nasional “Veteran” Jakarta",
  degree: "Bachelor's Degree (S1) · Informatics",
  period: "Aug 2023 - Present",
  status: "In progress",
  gpa: "3.90 / 4.00",
  summary:
    "Final-year undergraduate in Informatics combining academic depth in software engineering, database optimization, and system architecture with hands-on leadership as a GenBi (Generasi Baru Indonesia) Scholarship Awardee and 3rd Place National Business Idea Competition winner (EBIFEST 2025).",
};

export const FOCUS_AREAS = [
  {
    title: "Languages & Frontend",
    accent: "sky" as const,
    skills: [
      "TypeScript",
      "JavaScript",
      "Python",
      "Dart",
      "Swift",
      "C++",
      "C",
      "SQL",
      "Next.js 16 (App Router)",
      "React",
      "Tailwind CSS v4",
      "shadcn/ui",
      "Radix UI",
      "Figma",
    ],
  },
  {
    title: "Backend, APIs & Messaging",
    accent: "emerald" as const,
    skills: [
      "Node.js",
      "Express",
      "Laravel",
      "Filament",
      "RabbitMQ",
      "RESTful APIs",
      "NextAuth.js v5 (JWT & RBAC)",
      "Zod 4 Validation",
      "Telegram Bot API",
      "@react-pdf/renderer",
    ],
  },
  {
    title: "Database & Optimization",
    accent: "violet" as const,
    skills: [
      "PostgreSQL",
      "MySQL",
      "Supabase",
      "Prisma ORM 6.19",
      "Time-Series Modeling",
      "Composite Indexing",
      "PgBouncer Pooling",
      "Raw SQL Querying",
      "Atomic Transactions",
    ],
  },
  {
    title: "Mobile, DevOps & AI Tooling",
    accent: "amber" as const,
    skills: [
      "Flutter (BLoC)",
      "Hive (Flutter)",
      "Git & GitHub",
      "Vercel Serverless & Cron",
      "Postman",
      "Jira",
      "Pino Structured Logging",
      "PRD & ERD Docs",
      "Claude Code",
      "Antigravity",
      "T3 Code",
      "Codex",
    ],
  },
];

export const CREDENTIALS: CredentialItem[] = [
  {
    id: "ebifest-2025",
    title: "3rd Place, National Business Idea Competition (EBIFEST 2025)",
    issuer: "CREATORS, UPNVJ (Team Lead)",
    type: "Award",
    meta: "National Competition · 4-Member Team",
    description:
      "Led CREATORS, an AI-based pricing intelligence platform for Indonesian creators, brands, and agencies (TAM Rp 8T, SAM 500K creators, BEP ~1,670 paid users), complete with Figma mobile prototypes.",
    tags: ["Product Strategy", "AI Pricing", "Figma", "Pitch Deck"],
  },
  {
    id: "genbi-awardee",
    title: "GenBi (Generasi Baru Indonesia) Scholarship Awardee",
    issuer: "Bank Indonesia / GenBi",
    type: "Scholarship",
    meta: "Nationally Competitive Scholarship",
    description:
      "Selected for a nationally competitive scholarship program recognizing academic excellence (GPA 3.90/4.00), leadership potential, and commitment to positive social impact.",
    tags: ["Academic Excellence", "Leadership", "Social Impact"],
  },
  {
    id: "dicoding-flutter",
    title: "Belajar Membuat Aplikasi Flutter untuk Pemula",
    issuer: "Dicoding Indonesia",
    type: "Certification",
    meta: "40 Hours Training",
    description:
      "Completed 40-hour training covering layout building, widget management, navigation, asset integration, and deployment for Flutter mobile applications.",
    tags: ["Flutter", "Mobile UI", "Deployment"],
  },
  {
    id: "dicoding-dart",
    title: "Belajar Pemrograman dengan Dart",
    issuer: "Dicoding Indonesia",
    type: "Certification",
    meta: "20 Hours Course",
    description:
      "Completed 20-hour foundational course on Dart covering object-oriented programming, asynchronous programming (Futures), and functional styles.",
    tags: ["Dart", "OOP", "Async Futures"],
  },
  {
    id: "dicoding-sql",
    title: "Belajar Dasar Structured Query Language (SQL)",
    issuer: "Dicoding Indonesia",
    type: "Certification",
    meta: "Database Fundamentals",
    description:
      "Mastered SQL fundamentals including DDL, DML, relational constraints, and query operations using real database scenarios.",
    tags: ["SQL", "DDL / DML", "Constraints"],
  },
  {
    id: "dicoding-gcp-ai",
    title: "Belajar Dasar Google Cloud & Dasar AI",
    issuer: "Dicoding Indonesia",
    type: "Certification",
    meta: "2 Core Cloud & AI Certs",
    description:
      "Explored Compute Engine, Cloud Storage, IAM, and cloud cost models alongside AI fundamentals, machine learning data pipelines, and introductory deep learning.",
    tags: ["Google Cloud", "IAM", "AI & ML Basics"],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "tiktok-analytics-dashboard",
    title: "CAU Tools: TikTok Campaigns & Revenue Sharing",
    category: "Full-Stack Product",
    period: "May 2025 - Present",
    role: "Lead Product Engineer (Full-Stack)",
    status: "Live",
    description:
      "The team's internal app for TikTok campaign work. A brand brief turns into a campaign in one database transaction, video stats arrive on a schedule, and campaign revenue is split between the people who produced it, down to the last rupiah.",
    highlights: [
      "The Contribution Plan weighs 13 production stages and splits production costs across several people or vendors. Largest Remainder (Hamilton-Hare) rounding keeps shares at exactly 100% with no leftover rupiah.",
      "Proposals, campaign reports, and contribution plans render as PDFs on the server and stream over HTTP (@react-pdf/renderer). That replaced 2 to 3 hours of manual reporting per campaign.",
      "Video stats go into append-only snapshots. The scraper is swappable (mock, TikAPI, or CSV), isolates failures per video, logs every run as a ScrapeJob, and retries on Vercel Cron with exponential backoff. TikTok Studio CSV exports import too, with the missing year inferred.",
      "Ranking uses a raw SQL DISTINCT ON query weighted for relevance, and recommendations come from 4 aggregations run in parallel.",
      "Every API route goes through one withAuth() wrapper and a single PERMISSIONS matrix for ADMIN, EDITOR, and VIEWER. Pages check access on the server, and VIEWER accounts never receive prices or internal notes.",
      "Admins manage users from one page. Deactivating someone or forcing a password reset bumps a tokenVersion, and their session stops working within 60 seconds.",
      "Dashboard data loads in Server Components instead of a chain of client fetches. Session checks are cached in memory for 60 seconds, and concurrent checks for the same session share one request.",
      "A 77-file security and UX audit fixed Prisma P2028 transaction timeouts among other issues. 7 Vitest suites cover the permission matrix, page guards, redaction, revocation, the session cache, and regressions from the audit.",
      "The app refuses to boot when an environment variable fails Zod validation, logs through Pino, and serializes BigInt values before they reach JSON.",
    ],
    tags: ["Next.js 16", "Prisma", "Supabase", "NextAuth v5", "Vitest"],
    metricLabel: "Payout drift",
    metricValue: "Rp 0",
    url: "https://tiktok-dashboard-three.vercel.app/",
    screenshots: [
      {
        src: "/projects/tiktok-dashboard-briefs.png",
        caption: "Brief Tracker: pipeline brand inquiry hingga campaign delivery",
      },
      {
        src: "/projects/tiktok-dashboard-contributions.png",
        caption: "Contribution Plan: skema pembagian kerja & alokasi fee brand (Export PDF)",
      },
    ],
  },
  {
    id: "useme-macos",
    title: "Use Me: macOS Screen Time Suite",
    category: "macOS Native App",
    period: "2026 · v1.0.0",
    role: "Solo developer",
    status: "Live",
    description:
      "Battery-friendly native macOS Sonoma & Sequoia Menu Bar companion and interactive desktop widget app for tracking app usage, Pomodoro deep work, and productivity trends.",
    highlights: [
      "Interactive Desktop & Notification Center Widgets (Small/Medium/Large) with one-click Daily/Weekly/Monthly switching via AppIntents.",
      "1-second frontmost app sampling (`NSWorkspace`), idle detection (`CGEventSource`), and per-app daily usage limits.",
      "0 to 100 Productivity Score across 6 categories, Pomodoro focus timer, and CSV/JSON export.",
    ],
    tags: ["Swift 5.9+", "SwiftUI", "WidgetKit", "AppIntents"],
    metricLabel: "Platform",
    metricValue: "macOS 14+",
    url: "https://github.com/Jayflux/UseMe",
    repoUrl: "https://github.com/Jayflux/UseMe",
    videoSrc: "/projects/useme-workflow.mp4",
    videoPoster: "/projects/useme-workflow-poster.jpg",
    videoLabel: "Workflow demo",
  },
  {
    id: "juki-fish-farm",
    title: "Juki Fish Farm",
    category: "Agri-Tech Web Storefront",
    period: "2026 · UPNVJ Aksara Peduli",
    role: "Lead developer · client project",
    status: "Shipped",
    description:
      "Live stock, pricing, and direct WhatsApp ordering storefront for red tilapia aquaculture in Meruyung, Depok (10 ponds on ~2,000 m²), built with UPNVJ Aksara Peduli.",
    highlights: [
      "My part: PRD & architecture docs, public pages, partner auth, stock & price management, article editor, site settings, and product photo uploads.",
      "Real-time seller-updated tilapia stock (`1.000 kg`), unit price (`Rp35.000/kg`), and tiered bulk package pricing.",
      "Multi-page navigation (`Beranda`, `Produk`, `Artikel`, `Profil`, `Kontak`) with Google Maps & pre-filled WhatsApp checkout.",
      "Educational articles on pond aeration, fish health, and fresh tilapia selection.",
    ],
    tags: ["Next.js", "React", "Tailwind CSS", "Vercel"],
    metricLabel: "Location",
    metricValue: "Depok, ID",
    url: "https://jukifishfarm.vercel.app/",
    videoSrc: "/projects/jukifishfarm-workflow.mp4",
    videoPoster: "/projects/jukifishfarm-workflow-poster.jpg",
    videoLabel: "Workflow demo",
  },
  {
    id: "quriosity-card",
    title: "Quriosity: Conversation Card Games",
    category: "Interactive Web Game",
    period: "2026 · 13 Decks",
    role: "Solo developer",
    status: "Live",
    description:
      "Zero-login conversation card game for couples, friends, and late-night hangouts featuring an animated WebGL shader backdrop, bilingual ID/EN support, and online room codes.",
    highlights: [
      "13 curated decks totaling 3,258 cards across Couples, Friends/Group, and 18+ categories plus custom deck creation.",
      "4 play modes: Klasik 21 Q, Tanpa Batas, Pass & Play turn tracker, and Online Room Code multiplayer.",
      "Custom HTML5 Canvas/WebGL gradient shader (`bgShaderCanvas`), sound FX toggle, and `/api/decks` backend.",
    ],
    tags: ["Vanilla JS", "WebGL Shader", "CSS3", "Vercel"],
    metricLabel: "Card Library",
    metricValue: "3,258 Cards",
    url: "https://quriosity-card.vercel.app/",
    videoSrc: "/projects/quriosity-workflow.mp4",
    videoPoster: "/projects/quriosity-workflow-poster.jpg",
    videoLabel: "Workflow demo",
  },
  {
    id: "creators-ebifest",
    title: "CREATORS: AI Pricing Intelligence",
    category: "Product & UI/UX",
    period: "EBIFEST 2025",
    role: "Team Lead",
    status: "National 3rd Place",
    description:
      "National 3rd Place winning AI pricing intelligence platform by Team NextGen (UPNVJ) solving rate transparency and budget efficiency for Indonesian creators, brands, and agencies.",
    highlights: [
      "Market sizing (TAM Rp 8T, SAM 500K creators), 3-year financial projections, and Break-Even Point (~1,670 paid users).",
      "Mobile app UI/UX prototypes in Figma centered on data-driven pricing insights and brand collaboration workflows.",
      "Featured pitch & campaign reel showcasing the #RateYourWorth platform vision for EBIFEST 2025.",
    ],
    tags: ["Figma", "Product Strategy", "AI Pricing", "UI/UX"],
    metricLabel: "Award",
    metricValue: "3rd Place",
    url: "https://www.instagram.com/reel/DQUeqOPEgP_/",
    videoSrc: "/projects/creators-reel.mp4",
    videoPoster: "/projects/creators-poster.png",
    videoLabel: "Pitch reel",
    videoUrl: "https://www.instagram.com/reel/DQUeqOPEgP_/",
  },
  {
    id: "safe-telegram-bot",
    title: "SAFE Program Telegram Bot",
    category: "Automation Bot",
    period: "Aug - Dec 2025",
    role: "IT Development Intern",
    status: "Delivered",
    description:
      "Automated Telegram bot engineered at Kimia Farma Diagnostika for the internal SAFE program to streamline internal communication and elevate employee engagement.",
    highlights: [
      "Built with Node.js and Telegram Bot API.",
      "Delivered alongside cross-functional IT & communication teams.",
    ],
    tags: ["Node.js", "Telegram Bot API", "Automation"],
    metricLabel: "Company",
    metricValue: "Kimia Farma",
  },
  {
    id: "kimia-farma-web",
    title: "Corporate Web Platform Enhancement",
    category: "Web Maintenance & Opt",
    period: "Aug - Dec 2025",
    role: "IT Development Intern",
    description:
      "End-to-end maintenance, debugging, performance optimization, and internal campaign feature delivery across frontend and backend layers at Kimia Farma Diagnostika.",
    highlights: [
      "Full-stack debugging and stability enhancements.",
      "Digital asset design and on-schedule campaign launches.",
    ],
    tags: ["Full-Stack", "Optimization", "Debugging"],
    metricLabel: "Scope",
    metricValue: "End-to-End",
  },
  {
    id: "circleanakupn-ops",
    title: "Brand Partner & Scraping Workflows",
    category: "Analytics & Operations",
    period: "Nov 2024 - Present",
    role: "Team Manager",
    description:
      "Operational leadership across ~20 external brand partners paired with TikTok Studio analytics and automated data scraping workflows to guide product & content decisions.",
    highlights: [
      "Coordinated campus organizations and ~20 brand partners.",
      "Data-backed content iteration loop.",
    ],
    tags: ["TikTok Studio", "Data Scraping", "Operations"],
    metricLabel: "Partners",
    metricValue: "~20 Brands",
  },
];

export const ENGINEERING_ACTIVITY = [
  {
    action: "Shipped",
    target: "CAU Tools payout engine, role permissions, and server-rendered PDF reports",
    time: "May 2025 - Present",
    href: "#work",
  },
  {
    action: "Released",
    target: "Use Me v1.0.0, a native macOS SwiftUI screen time tracker with desktop widgets",
    time: "2026",
    href: "https://github.com/Jayflux/UseMe",
  },
  {
    action: "Launched",
    target: "Juki Fish Farm & Quriosity Card Games on Vercel",
    time: "2026",
    href: "#work",
  },
  {
    action: "Delivered",
    target: "SAFE Program Telegram Bot & Web Optimization at Kimia Farma Diagnostika",
    time: "Aug - Dec 2025",
    href: "#experience",
  },
  {
    action: "Awarded",
    target: "3rd Place National Business Idea (EBIFEST 2025) with CREATORS (UPNVJ)",
    time: "2025",
    href: "#credentials",
  },
];
