export const profile = {
  name: "Piolo V. Mangilog",
  photo: "/profile.jpg",
  maskedPhoto: "/profile-masked.jpg",
  firstName: "Piolo",
  role: "AI-Native Software Engineer — Agentic Workflows · Automation · Full-Stack",
  location: "Ibajay, Aklan, Philippines",
  email: "piolovenusmangilog@gmail.com",
  phone: "+639566388760",
  linkedin: "https://linkedin.com/in/piolo-mangilog",
  github: "https://github.com/Piyolo",
  tagline:
    "I build software with a pulse — tools people actually use, on hardware they already own.",
  summary:
    "Cum Laude BS Information Technology graduate building systems end to end — from design and APIs to deployment. I work AI-native: multi-agent orchestration with OpenCode and Qoder, AI-assisted workflow automation, and APIs and webhooks wired into production. Recent deliveries include MC - Supervisor (Rust server control center), IbajayEats (hometown food delivery marketplace), AccVote (live online election system), DOST Aklan's government systems, and BlindSpot (on-device ML for blind users).",
  stats: [
    { label: "Shipped systems", value: "7" },
    { label: "Standing", value: "Cum Laude" },
    { label: "Latest build", value: "IbajayEats" },
  ],
  currently: [
    { label: "building", value: "MC - Supervisor (Rust server manager via Qoder)" },
    { label: "automating", value: "AI & webhook workflows with n8n + LLMs" },
    { label: "exploring", value: "multi-agent orchestration pipelines" },
  ],
};

/** Flat sticker labels for the draggable skills board — mobile + web core,
    the ML runtime behind BlindSpot, plus the day-to-day delivery tooling.
    No hierarchy: every sticker is equal. */
export const skillStickers: string[] = [
  "Flutter",
  "TypeScript",
  "JavaScript",
  "React",
  "Tailwind CSS",
  "PostgreSQL",
  "Git",
  "OpenCode",
  "Qoder",
  "n8n",
  "TensorFlow Lite",
];

export const experience = [
  {
    role: "Software Engineer Intern",
    org: "DOST Aklan — Provincial Science and Technology Office",
    period: "Feb 2026 — May 2026",
    bullets: [
      "Developed a full-stack procurement management system (PHP, MySQL, JavaScript) for tracking Purchase Requests and Requests for Service, with role-based access for end users, approvers, and admins, plus a full approval workflow.",
      "Implemented e-signature integration, paginated sortable tables, dashboard stat cards, government-standard printable forms, and LAN-ready deployment for office-wide use.",
      "Built a face-recognition-based Daily Time Record system using Python and MediaPipe for real-time attendance logging.",
      "Developed the Flutter mobile frontend for iSkolar, a scholarship management app for DOST Region VI scholars — covering document submission, an event calendar, and multi-step request forms.",
    ],
  },
];

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  period: string;
  status: "Deployed" | "Prototype" | "Recognized" | "In Progress" | "Live Beta";
  stack: string[];
  bullets: string[];
  featured?: boolean;
  // Link to the project's public source code. Leave "" to hide the button.
  githubUrl?: string;
  // A hands-on demo the visitor can actually use (APK download, live site, etc).
  // Leave undefined to hide — pair with `unavailableNote` to explain why.
  demo?: { label: string; url: string };
  // Optional short caveat shown under the demo button (e.g. build limitations).
  demoNote?: string;
  // Shown instead of a demo button when there isn't one to give (private,
  // unfinished, or not solely yours to share). Keeps the card honest instead
  // of leaving a dead space or a fake link.
  unavailableNote?: string;
};

export const projects: Project[] = [
  {
    slug: "mc-supervisor",
    title: "MC - Supervisor",
    tagline:
      "A local-first Rust desktop control center for Minecraft servers — built end to end through multi-agent workflows in Qoder.",
    period: "Nov 2026 — Present",
    status: "Deployed",
    stack: ["Rust", "egui", "Inno Setup", "Windows"],
    bullets: [
      "Local-first Rust desktop server control center, orchestrated and shipped through multi-agent workflows in Qoder.",
      "Automated Java runtime detection and validation, so the right runtime is always in place before the server runs.",
      "Playit.gg tunneling for public connections, distributed as a ~9 MB Inno Setup installer for Windows.",
    ],
    demo: { label: "Visit website & installers", url: "https://mc-supervisor.piyo-dev.workers.dev/" },
    demoNote: "Cloudflare-hosted project site — feature tour and Windows installer downloads.",
  },
  {
    slug: "ibajay-delivery",
    title: "IbajayEats — Food Delivery Platform",
    tagline:
      "A hometown food delivery marketplace for Ibajay, Aklan: marketing website, customer and vendor mobile apps, admin console, and a real-time API — built solo in one month.",
    period: "Aug 2026 — Nov 2026",
    status: "Deployed",
    stack: ["Flutter", "FastAPI", "PostgreSQL", "React", "TypeScript", "WebSockets"],
    bullets: [
      "Shipped end-to-end in a one-month sprint: React + TypeScript website, two Flutter mobile apps (customer ordering, vendor store & menu management), and an admin console.",
      "FastAPI + async SQLAlchemy + PostgreSQL API: JWT auth with email OTP, geolocation-based vendor discovery, order lifecycle, live GPS tracking and chat over WebSockets.",
      "Image uploads via Cloudinary-backed storage, Dockerized deploys, and the full platform open sourced.",
    ],
    featured: true,
    githubUrl: "https://github.com/Piyolo/ibajay-delivery",
  },
  {
    slug: "blindspot",
    title: "BlindSpot",
    tagline:
      "Real-time object detection for visually impaired users — on-device ML with voice feedback, no internet required.",
    period: "Jun 2025 — Dec 2025",
    status: "Deployed",
    stack: ["Android", "Java", "TensorFlow Lite", "YOLO"],
    bullets: [
      "Built a real-time object detection app for visually impaired users using on-device ML and voice feedback.",
      "Owned the app through a full research, development, and testing cycle to validate accuracy and usability.",
      "Architected reusable AppDrawer & BottomNavBar components, centralized routing, and chunked file upload for slow connections.",
    ],
    featured: true,
    // TODO: paste your BlindSpot GitHub repo URL here
    githubUrl: "",
    // Demo APK hosted on Google Drive (~600MB, too large for the repo/deploy)
    demo: { label: "Download demo app", url: "https://drive.google.com/file/d/15uD4xvLJFZASyTKtmwDTW_psBQZEeYvk/view?usp=drive_link" },
    demoNote: "Offline build — voice/TTS commands aren't available in this version. ~600MB download.",
  },
  {
    slug: "procurement",
    title: "Procurement Management System",
    tagline:
      "Government-standard procurement workflow tool built for DOST Aklan's daily operations.",
    period: "May 2026",
    status: "Deployed",
    stack: ["PHP", "MySQL", "JavaScript", "HTML/CSS"],
    bullets: [
      "Full-stack system for Purchase Requests and Requests for Service, with role-based access across end users, approvers, and admins.",
      "Implemented e-signature integration, paginated sortable tables, dashboard stat cards, and LAN-ready XAMPP deployment.",
    ],
    unavailableNote: "Internal government deployment — not publicly available.",
  },
  {
    slug: "dtr-system",
    title: "Face Recognition DTR System",
    tagline: "Real-time attendance logging for interns using live facial landmark detection.",
    period: "Mar 2026 — May 2026",
    status: "Deployed",
    stack: ["Python", "MediaPipe", "OpenCV"],
    bullets: [
      "Built a face-recognition-based Daily Time Record system for interns.",
      "Used real-time facial landmark detection to log attendance automatically and reduce manual entry.",
    ],
    githubUrl: "https://github.com/Piyolo/frs-dtr",
  },
  {
    slug: "iskolar",
    title: "iSkolar",
    tagline: "Mobile app helping DOST Region VI scholars manage documents, events, and requests.",
    period: "Mar 2026 — May 2026",
    status: "Deployed",
    stack: ["Flutter", "Dart"],
    bullets: [
      "Built the mobile frontend for a scholarship management app used by DOST Region VI scholars.",
      "Covered document submission, an event calendar, multi-step request forms, and inbox messaging.",
    ],
    unavailableNote: "Frontend-only build — source managed by DOST's dev team.",
  },
  {
    slug: "school-voting-system",
    title: "AccVote — Online Election System",
    tagline:
      "A capstone build for a paying school client — a secure online election platform where students vote once per position, admins run the election, and results are public and live.",
    period: "2026",
    status: "Deployed",
    stack: ["PHP", "PostgreSQL", "Vanilla JS", "Render", "Neon"],
    bullets: [
      "Built the full election lifecycle solo for a paying client — draft, scheduled, ongoing, and closed states, with support for multiple concurrent elections and party-list candidates.",
      "Prevented double-voting with a unique DB constraint plus a row-locked transaction that re-checks vote status, closing the race condition between rapid duplicate submissions.",
      "Shipped CSRF protection, bcrypt password hashing, session-fixation prevention, and per-IP rate limiting on auth flows, then deployed to production on Render + Neon Postgres with a custom domain.",
    ],
    // Live client project deployed on Render.
    // Login requires a real student ID, so this mostly shows the public UI/results.
    demo: { label: "Visit live site", url: "https://accvoting.onrender.com" },
    demoNote: "Public demo — you can browse the interface and live results, but logging in requires a real student ID.",
  },
];

export const education = {
  degree: "BS Information Technology, Major in Software Engineering",
  honor: "Cum Laude",
  school: "Aklan State University — Kalibo Campus",
  period: "2022 — 2026",
  deansList: ["Y1 S2", "Y2 S2", "Y3 S1", "Y3 S2", "Y4 S1", "Y4 S2"],
};

export const certifications = [
  "Professional Eligibility — Civil Service Commission (CSC)",
  "TensorFlow Lite for Mobile Development",
  "Android Development Fundamentals",
  "AI Prompt Engineering",
];

/* -------------------------------------------------------------------------
   The freedom wall — personal builds, every one deployed on Vercel.
   Cards pin a live screenshot of the site; clicking opens the real thing.
   `image` files live in /public/showcase/personal and were captured from
   the production URLs at 1280x800.
   ------------------------------------------------------------------------- */
export type PersonalProject = {
  slug: string;
  name: string;
  kicker: string;
  /** one line, lowercase — it renders in the handwritten caption face */
  blurb: string;
  tags: string[];
  url: string;
  image: string;
  /** Recorded scroll-through of the live site, played in the card. */
  video?: string;
};

export const personalProjects: PersonalProject[] = [
  {
    slug: "vesper",
    name: "Vesper",
    kicker: "Meridian Instruments",
    blurb: "a polysynth you can actually play, right in the hero",
    tags: ["Web Audio", "TypeScript"],
    url: "https://vesper-synth-steaive.vercel.app/",
    image: "/showcase/personal/vesper.jpg",
    video: "/showcase/personal/vesper.webm",
  },
  {
    slug: "vanta",
    name: "Vanta",
    kicker: "Unit One",
    blurb: "240 Blender frames, scrubbed by your scrollbar",
    tags: ["Blender", "Canvas"],
    url: "https://vanta-steaive.vercel.app/",
    image: "/showcase/personal/vanta.jpg",
    video: "/showcase/personal/vanta.webm",
  },
  {
    slug: "tape04",
    name: "Tape 04",
    kicker: "The Sub-Levels",
    blurb: "a first-person horror game with zero asset files",
    tags: ["Game", "Code-generated"],
    url: "https://tape04.vercel.app/",
    image: "/showcase/personal/tape04.jpg",
    video: "/showcase/personal/tape04.webm",
  },
  {
    slug: "marginalia",
    name: "Marginalia",
    kicker: "Books · est. 1994",
    blurb: "a whole bookshop with a 3D shelf in the front window",
    tags: ["WebGL", "Storefront"],
    url: "https://bookstore-lovat-nu.vercel.app/",
    image: "/showcase/personal/marginalia.jpg",
    video: "/showcase/personal/marginalia.webm",
  },
  {
    slug: "nike-collage",
    name: "Nike Collage",
    kicker: "Scroll-driven",
    blurb: "a campaign torn into moving paper",
    tags: ["WebGL", "Collage"],
    url: "https://nike-collage-showcase.vercel.app/",
    image: "/showcase/personal/nike-collage.jpg",
    video: "/showcase/personal/nike-collage.webm",
  },
  {
    slug: "canon-collage",
    name: "Canon Collage",
    kicker: "Scroll-driven",
    blurb: "same engine, colder light — film, glass, print",
    tags: ["WebGL", "Collage"],
    url: "https://canon-collage-showcase.vercel.app/",
    image: "/showcase/personal/canon-collage.jpg",
    video: "/showcase/personal/canon-collage.webm",
  },
  {
    slug: "chess-minds",
    name: "Chess Minds",
    kicker: "Gambit/64",
    blurb: "45 plies, one shader, eight art movements",
    tags: ["WebGL", "Shaders"],
    url: "https://chess-minds-showcase.vercel.app/",
    image: "/showcase/personal/chess-minds.jpg",
    video: "/showcase/personal/chess-minds.webm",
  },
];

/* -------------------------------------------------------------------------
   The ID badge — a laminated staff card for the sticky rail on page one.
   The photo is the plain studio portrait; `maskedPhoto` is the same
   photograph with a Batman mask composited on, so the two are pixel-aligned
   and the badge can cross-fade between them.
   ------------------------------------------------------------------------- */
export const idCard = {
  holder: "Piolo V. Mangilog",
  role: "Software Engineer",
  id: "PM-2026-0417",
  status: "OPEN TO WORK",
  location: "Ibajay, Aklan, PH",
  issued: "2026",
  clearance: "Cum Laude · BS Information Technology",
  photo: "/profile.jpg",
  maskedPhoto: "/profile-masked.jpg",
};

/** The three things he keeps getting asked for. */
export const capabilities: {
  key: string;
  num: string;
  title: string;
  icon: "workflow" | "layers" | "smartphone";
  blurb: string;
  proof: string[];
}[] = [
  {
    key: "ai",
    num: "01",
    title: "AI Workflows & Automation",
    icon: "workflow",
    blurb:
      "Agents, APIs, and pipelines — multi-agent orchestration with OpenCode & Qoder, LLM API routing, and webhooks.",
    proof: [
      "MC - Supervisor — built via multi-agent workflows",
      "n8n + LLM automation pipelines",
    ],
  },
  {
    key: "fullstack",
    num: "02",
    title: "Full-Stack & Desktop Systems",
    icon: "layers",
    blurb:
      "End to end — web and API platforms like IbajayEats & AccVote, plus native Rust desktop apps like MC - Supervisor.",
    proof: [
      "IbajayEats & AccVote — web, API, deploy",
      "MC - Supervisor — Rust desktop control center",
    ],
  },
  {
    key: "mobile",
    num: "03",
    title: "Mobile & Edge AI",
    icon: "smartphone",
    blurb:
      "Cross-platform Flutter apps like iSkolar, and on-device ML & computer vision like BlindSpot & FRS DTR.",
    proof: [
      "iSkolar — Flutter for DOST Region VI scholars",
      "BlindSpot & FRS DTR — on-device ML",
    ],
  },
];

/** Photographic milestones — pinned polaroids on page one. */
export const milestones = [
  {
    image: "/photos/milestone-techfest.jpg",
    caption: "TechFest — on stage, headset mic and all",
    span: "lg:col-span-7",
    tape: "#F5B841",
  },
  {
    image: "/photos/milestone-ched-raise.jpg",
    caption: "CHED RAISE — raising AI education",
    span: "lg:col-span-5",
    tape: "#0E7C7B",
  },
  {
    image: "/photos/milestone-lanyard.jpg",
    caption: "wearing the lanyard",
    span: "lg:col-span-4",
    tape: "#C22460",
  },
  {
    image: "/photos/editorial-mic.jpg",
    caption: "caught mid-talk",
    span: "lg:col-span-8",
    tape: "#4D7CFE",
  },
];

/** Contact channels — the four ways to reach him. */
export const contactChannels = [
  {
    icon: "mail",
    label: "piolovenusmangilog@gmail.com",
    href: "mailto:piolovenusmangilog@gmail.com",
    purpose: "Best for anything with detail. I reply within a day.",
    copyable: true,
  },
  {
    icon: "phone",
    label: "+63 956 638 8760",
    href: "tel:+639566388760",
    purpose: "Calls and voice notes, weekdays 9am–6pm PHT.",
    copyable: true,
  },
  {
    icon: "linkedin",
    label: "linkedin.com/in/piolo-mangilog",
    href: "https://linkedin.com/in/piolo-mangilog",
    purpose: "Roles, referrals, and professional context.",
    copyable: false,
  },
  {
    icon: "github",
    label: "github.com/Piyolo",
    href: "https://github.com/Piyolo",
    purpose: "Code, commits, and the open-source side projects.",
    copyable: false,
  },
];

/** What he is actually looking for in a next role. */
export const lookingFor = [
  {
    title: "AI automation, agentic engineering, or full-stack roles",
    detail: "High-ownership scope — building real workflows, APIs, and production systems.",
  },
  {
    title: "Product that reaches actual users",
    detail: "Government, education, or local commerce — anywhere the stakes are real.",
  },
  {
    title: "Small teams, real ownership",
    detail: "I like owning a slice end to end, not a slice of a slice.",
  },
];
