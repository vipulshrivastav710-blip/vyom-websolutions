import { SERVICES } from "@/config/site";
import { ServiceDetailTemplate } from "@/components/sections/ServiceDetailTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

const service = SERVICES.find((s) => s.slug === "web-development")!;

export const metadata = buildPageMetadata({
  title: service.title,
  description: service.summary,
  path: "/services/web-development",
});

export default function WebDevelopmentPage() {
  return <ServiceDetailTemplate service={service} />;
}
