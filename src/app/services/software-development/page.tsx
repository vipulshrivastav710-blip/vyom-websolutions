import { SERVICES } from "@/config/site";
import { ServiceDetailTemplate } from "@/components/sections/ServiceDetailTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

const service = SERVICES.find((s) => s.slug === "software-development")!;

export const metadata = buildPageMetadata({
  title: service.title,
  description: service.summary,
  path: "/services/software-development",
});

export default function SoftwareDevelopmentPage() {
  return <ServiceDetailTemplate service={service} />;
}
