import type { MetadataRoute } from "next";
import { SITE_STATIC_ROUTES } from "@/config/site";
import { absoluteUrl } from "@/lib/seo/metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2027-01-01");
  return SITE_STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route),
    lastModified,
    changeFrequency: route === "/" || route === "/portfolio" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route.startsWith("/services") || route.startsWith("/products") ? 0.85 : 0.7,
  }));
}
