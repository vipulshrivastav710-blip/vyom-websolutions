import { ContactClient } from "@/components/sections/ContactClient";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Contact Us",
  description:
    "Start a project enquiry with VYOM Websolutions for websites, e-commerce, AI solutions, workflow automation, or software development.",
  path: "/contact",
});

export default function ContactPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <ContactClient />
    </>
  );
}
