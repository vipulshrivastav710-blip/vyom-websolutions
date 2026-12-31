import { SERVICES } from "@/config/site";
import { ServiceDetailTemplate } from "@/components/sections/ServiceDetailTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

const service = SERVICES.find((s) => s.slug === "business-automation")!;

export const metadata = buildPageMetadata({
  title: service.title,
  description: service.summary,
  path: "/services/business-automation",
});

export default function BusinessAutomationPage() {
  return <ServiceDetailTemplate service={service} />;
}
