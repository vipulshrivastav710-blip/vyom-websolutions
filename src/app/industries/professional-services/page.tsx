import { INDUSTRIES } from "@/config/site";
import { IndustryDetailTemplate } from "@/components/sections/IndustryDetailTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

const industry = INDUSTRIES.find((i) => i.slug === "professional-services")!;

export const metadata = buildPageMetadata({
  title: `${industry.title} Solutions`,
  description: industry.summary,
  path: "/industries/professional-services",
});

export default function ProfessionalServicesIndustryPage() {
  return <IndustryDetailTemplate industry={industry} />;
}
