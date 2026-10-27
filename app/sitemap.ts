import type { MetadataRoute } from "next";
import { ROUTES } from "@/lib/routes";

const base = "https://piolomangilog.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  return [ROUTES.about, ROUTES.work, ROUTES.contact].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: path === ROUTES.about ? 1 : 0.8,
  }));
}
