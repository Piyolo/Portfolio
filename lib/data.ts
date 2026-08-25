export const profile = {
  name: "Piolo V. Mangilog",
  photo: "/profile.jpg",
  firstName: "Piolo",
  role: "Software Engineer — Mobile · ML · Full-Stack",
  location: "Ibajay, Aklan, Philippines",
  email: "piolovenusmangilog@gmail.com",
  phone: "+639566388760",
  linkedin: "https://linkedin.com/in/piolo-mangilog",
  github: "https://github.com/Piyolo",
  summary:
    "Aspiring software engineer and Cum Laude BS Information Technology student with hands-on experience across full-stack development, mobile applications, backend systems, and AI-powered tools. I've shipped enterprise management systems, Android apps, and machine-learning-based assistive technology — from procurement workflows used by a government office to an object-detection app built for visually impaired users.",
  stats: [
    { label: "Shipped systems", value: "5" },
    { label: "Standing", value: "Cum Laude" },
    { label: "Latest role", value: "DOST Intern" },
  ],
};

export const skills = [
  {
    category: "Languages",
    items: ["Java", "Kotlin", "Python", "C#", "PHP", "JavaScript", "HTML5", "CSS3", "XML", "Dart", "Visual Basic"],
  },
  {
    category: "Mobile",
    items: ["Flutter", "Android SDK", "UI/UX", "Retrofit", "Real-time image processing", "Sensor integration"],
  },
  {
    category: "Web & Backend",
    items: ["FastAPI", "MySQL", "REST API design", "Bearer token auth"],
  },
  {
    category: "ML & Computer Vision",
    items: ["TensorFlow Lite", "YOLO", "MediaPipe", "On-device inference"],
  },
  {
    category: "Tools",
    items: ["Android Studio", "Git", "GitHub", "VS Code", "Visual Studio", "Anaconda"],
  },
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
  status: "Deployed" | "Prototype" | "Recognized" | "In Progress";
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
    slug: "ibajay-delivery",
    title: "IbajayDelivery — Ibajay Eats",
    tagline:
      "A local food delivery platform for Ibajay, Aklan — customer ordering, vendor management, and an admin dashboard, end to end.",
    period: "Aug 2026 — Present",
    status: "In Progress",
    stack: ["Flutter", "FastAPI", "React", "TypeScript", "Three.js"],
    bullets: [
      "Building a full delivery ecosystem: a Flutter customer app for browsing and ordering, a Flutter vendor app for managing stores and orders, and an admin dashboard.",
      "Designed the FastAPI backend powering auth, menus, and order flow across all three clients.",
      "Shipped a scroll-reactive 3D marketing site (React Three Fiber + Framer Motion) showcasing both apps at ibajayeats.linkpc.net.",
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
    // TODO: paste the GitHub Release asset URL once uploaded (600MB is too
    //  large to bundle in the repo/Vercel deploy — do NOT point at /public/downloads).
    demoNote: "Offline build — voice/TTS commands aren't available in this version. ~600MB download.",
  },
  {
    slug: "terrafarm",
    title: "TerraFarm",
    tagline:
      "Offline, battery-powered soil and weather monitor built for smallholder farmers.",
    period: "Dec 2024 — Apr 2025",
    status: "Recognized",
    stack: ["IoT", "Hardware", "Embedded Systems"],
    bullets: [
      "Co-developed a smart soil and weather monitoring device tracking moisture, temperature, and humidity.",
      "Competed at AppCon, a national OTIS competition, and was recognized as a startup by the school's Technest Office.",
    ],
    featured: true,
    unavailableNote: "Hardware project — analyst role, no public repository.",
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
    unavailableNote: "Work in progress — not yet public.",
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
    unavailableNote: "Built the frontend — now maintained by DOST's dev team.",
  },
  {
    slug: "school-voting-system",
    title: "School Voting System",
    tagline:
      "A secure online election platform for a paying school client — students vote once per position, admins run the election, results are public and live.",
    // TODO: confirm/adjust these dates
    period: "2026",
    status: "Deployed",
    stack: ["PHP", "PostgreSQL", "Vanilla JS", "Render", "Neon"],
    bullets: [
      "Built the full election lifecycle solo for a paying client — draft, scheduled, ongoing, and closed states, with support for multiple concurrent elections and party-list candidates.",
      "Prevented double-voting with a unique DB constraint plus a row-locked transaction that re-checks vote status, closing the race condition between rapid duplicate submissions.",
      "Shipped CSRF protection, bcrypt password hashing, session-fixation prevention, and per-IP rate limiting on auth flows, then deployed to production on Render + Neon Postgres with a custom domain.",
    ],
    // Live client project — test database only, so a public demo link is fine.
    // Login requires a real student ID, so this mostly shows the public UI/results.
    demo: { label: "Visit live site", url: "https://www.votingacc.linkpc.net" },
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
