import type { MetadataRoute } from "next";
import { SITE_STATIC_ROUTES } from "@/config/site";
import { absoluteUrl } from "@/lib/seo/metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2027-01-02");
  return SITE_STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route),
    lastModified,
    changeFrequency:
      route === "/" ||
      route === "/portfolio" ||
      route === "/marketplace" ||
      route === "/ai-labs" ||
      route === "/developers"
        ? "weekly"
        : "monthly",
    priority:
      route === "/"
        ? 1
        : route === "/marketplace" ||
            route === "/solutions" ||
            route === "/ai-labs" ||
            route === "/developers" ||
            route === "/products/businessos"
          ? 0.9
          : route.startsWith("/services") || route.startsWith("/products")
            ? 0.85
            : 0.7,
  }));
}
