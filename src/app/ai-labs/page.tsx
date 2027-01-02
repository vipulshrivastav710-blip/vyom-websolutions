import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { AiLabsInteractive } from "@/components/sections/AiLabsInteractive";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "VYOM AI Labs — Provider-Independent AI Systems",
  description:
    "Explore VYOM AI Labs: website assistants, business assistants, support agents, documentation generators, workflow automation, and code assistants with graceful fallback.",
  path: "/ai-labs",
});

export default function AiLabsPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "AI Labs", path: "/ai-labs" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "VYOM AI Labs" }]} />
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              Division 04 · VYOM AI Labs
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Practical, provider-independent AI systems
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Connect Gemini, OpenAI, or compatible models purely via server-side
              Edge Function secrets. Zero browser-exposed keys and honest fallback
              when an AI provider is not yet configured.
            </p>
          </div>
        </div>
      </section>
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AiLabsInteractive />
        </div>
      </section>
    </>
  );
}
