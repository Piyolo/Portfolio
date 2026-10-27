import { IconType } from "react-icons";
import {
  SiKotlin,
  SiPython,
  SiPhp,
  SiJavascript,
  SiHtml5,
  SiXml,
  SiDart,
  SiFlutter,
  SiAndroid,
  SiFastapi,
  SiMysql,
  SiTensorflow,
  SiMediapipe,
  SiYolo,
  SiAndroidstudio,
  SiGit,
  SiGithub,
  SiAnaconda,
  SiTypescript,
  SiReact,
  SiTailwindcss,
  SiPostgresql,
  SiDocker,
} from "react-icons/si";
import { DiJava, DiCss3, DiVisualstudio, DiCode } from "react-icons/di";
import {
  Hash,
  FileCode,
  PenTool,
  Plug,
  ScanEye,
  Radio,
  Webhook,
  KeyRound,
  Cpu,
  type LucideIcon,
} from "lucide-react";

// Most skills map to a real brand logo. A few (concepts, or brands with no
// logo available in either icon set — C#, VS Code, Visual Basic) fall back
// to a plain lucide icon so the grid still reads consistently.
export const skillIcons: Record<string, IconType | LucideIcon> = {
  Java: DiJava,
  Kotlin: SiKotlin,
  Python: SiPython,
  "C#": Hash,
  PHP: SiPhp,
  JavaScript: SiJavascript,
  HTML5: SiHtml5,
  CSS3: DiCss3,
  XML: SiXml,
  Dart: SiDart,
  "Visual Basic": FileCode,

  Flutter: SiFlutter,
  "Android SDK": SiAndroid,
  "UI/UX": PenTool,
  Retrofit: Plug,
  "Real-time image processing": ScanEye,
  "Sensor integration": Radio,

  FastAPI: SiFastapi,
  MySQL: SiMysql,
  "REST API design": Webhook,
  "Bearer token auth": KeyRound,

  TypeScript: SiTypescript,
  React: SiReact,
  "Tailwind CSS": SiTailwindcss,
  PostgreSQL: SiPostgresql,
  Docker: SiDocker,
  WebSockets: Webhook,

  "TensorFlow Lite": SiTensorflow,
  YOLO: SiYolo,
  MediaPipe: SiMediapipe,
  "On-device inference": Cpu,

  "Android Studio": SiAndroidstudio,
  Git: SiGit,
  GitHub: SiGithub,
  "VS Code": DiCode,
  "Visual Studio": DiVisualstudio,
  Anaconda: SiAnaconda,
};
