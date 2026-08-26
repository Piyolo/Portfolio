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
    "Software engineer and Cum Laude BS Information Technology graduate building real systems end to end — most recently IbajayEats, a food delivery marketplace for my hometown (website, two mobile apps, and a real-time API in one month). I've shipped enterprise tools used by a government office, Android apps, and machine-learning-based assistive technology.",
  stats: [
    { label: "Shipped systems", value: "6" },
    { label: "Standing", value: "Cum Laude" },
    { label: "Latest build", value: "IbajayEats" },
  ],
};

export const skills = [
  {
    category: "Languages",
    items: ["Java", "Kotlin", "Python", "C#", "PHP", "JavaScript", "TypeScript", "Dart", "HTML5", "CSS3"],
  },
  {
    category: "Mobile",
    items: ["Flutter", "Android SDK", "UI/UX", "Retrofit", "Real-time image processing", "Sensor integration"],
  },
  {
    category: "Web & Backend",
    items: ["React", "Tailwind CSS", "FastAPI", "SQLAlchemy", "PostgreSQL", "MySQL", "REST API design", "JWT auth", "WebSockets"],
  },
  {
    category: "ML & Computer Vision",
    items: ["TensorFlow Lite", "YOLO", "MediaPipe", "On-device inference"],
  },
  {
    category: "Tools & Platforms",
    items: ["Docker", "Git", "GitHub", "Android Studio", "VS Code", "Visual Studio", "Anaconda"],
  },
];

export const experience = [
  {
    role: "Full Stack Developer",
    org: "IbajayEats — self-initiated platform, open sourced",
    period: "Jul 2026 — Aug 2026",
    bullets: [
      "Shipped a complete food delivery marketplace in a one-month sprint: a React + TypeScript website, customer and vendor Flutter mobile apps, an admin console, and a FastAPI backend.",
      "Built the API on FastAPI + async SQLAlchemy + PostgreSQL: JWT auth with email OTP, geolocation-based vendor discovery, order lifecycle management, and live GPS tracking and chat over WebSockets.",
      "Dockerized the backend for deployment and open-sourced the entire platform at github.com/Piyolo/ibajay-delivery.",
    ],
  },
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
    slug: "ibajay-delivery",
    title: "IbajayEats — Food Delivery Platform",
    tagline:
      "A hometown food delivery marketplace for Ibajay, Aklan: marketing website, customer and vendor mobile apps, admin console, and a real-time API — built solo in one month.",
    period: "Jul 2026 — Aug 2026",
    status: "Live Beta",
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
