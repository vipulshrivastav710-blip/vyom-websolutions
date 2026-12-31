import { INDUSTRIES } from "@/config/site";
import { IndustryDetailTemplate } from "@/components/sections/IndustryDetailTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

const industry = INDUSTRIES.find((i) => i.slug === "retail")!;

export const metadata = buildPageMetadata({
  title: `${industry.title} Solutions`,
  description: industry.summary,
  path: "/industries/retail",
});

export default function RetailIndustryPage() {
  return <IndustryDetailTemplate industry={industry} />;
}
