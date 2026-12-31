import { SERVICES } from "@/config/site";
import { ServiceDetailTemplate } from "@/components/sections/ServiceDetailTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

const service = SERVICES.find((s) => s.slug === "ai-solutions")!;

export const metadata = buildPageMetadata({
  title: service.title,
  description: service.summary,
  path: "/services/ai-solutions",
});

export default function AiSolutionsPage() {
  return <ServiceDetailTemplate service={service} />;
}
