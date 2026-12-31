import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Terms & Conditions",
  description:
    "Website usage terms, legal status transparency, product disclaimers, and intellectual property guidelines for VYOM Websolutions.",
  path: "/terms-and-conditions",
});

export default function TermsPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms-and-conditions" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <section className="bg-navy-grid pb-14 pt-32 text-white lg:pt-36">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "Terms & Conditions" }]} />
          <h1 className="font-display text-3xl font-bold sm:text-5xl">Terms &amp; Conditions</h1>
          <p className="mt-3 text-sm text-slate-300">Last updated: January 1, 2027</p>
        </div>
      </section>

      <article className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-4xl space-y-8 px-4 text-sm leading-relaxed text-slate-700 sm:px-6 sm:text-base lg:px-8">
          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">1. Acceptance of Terms</h2>
            <p className="mt-2">
              By accessing this website, you agree to use it lawfully and in
              accordance with these terms. Project engagements are governed by
              separate written proposals and scope agreements signed between both
              parties.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">2. Entity Status Transparency</h2>
            <p className="mt-2">
              VYOM Websolutions currently operates as an independent technology
              venture led by Vipul Shrivastava (Founder &amp; CEO). No claim of
              corporate incorporation or statutory registration is made on this
              website unless and until formally confirmed.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">3. Product Roadmap Disclaimer</h2>
            <p className="mt-2">
              VYOM BusinessOS is currently in active development. Module descriptions,
              conceptual diagrams, and roadmap statuses labeled <em>In Development</em>{" "}
              or <em>Planned</em> are informational and may evolve prior to general
              availability. Submitting a pilot request does not create a commercial
              contract or guarantee immediate access.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">4. Acceptable Use</h2>
            <p className="mt-2">
              You must not submit unlawful, deceptive, or automated spam payloads,
              attempt unauthorized access to administrative routes, or probe
              database or Edge Function endpoints beyond normal website use.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">5. Intellectual Property</h2>
            <p className="mt-2">
              Original brand elements, graphics, copy, and source code presented on
              this site remain the property of VYOM Websolutions unless explicitly
              assigned in a client engagement agreement.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">6. Governing Law</h2>
            <p className="mt-2">
              These terms are governed by the applicable laws of India. Specific
              service contracts may define dedicated dispute resolution and
              jurisdiction clauses agreed by both parties.
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
