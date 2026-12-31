import { SERVICES } from "@/config/site";
import { ServiceDetailTemplate } from "@/components/sections/ServiceDetailTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

const service = SERVICES.find((s) => s.slug === "ecommerce")!;

export const metadata = buildPageMetadata({
  title: service.title,
  description: service.summary,
  path: "/services/ecommerce",
});

export default function EcommercePage() {
  return <ServiceDetailTemplate service={service} />;
}
