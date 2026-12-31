import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Refund Policy",
  description:
    "Clear milestone-based cancellation and refund policy principles for VYOM Websolutions service engagements.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Refund Policy", path: "/refund-policy" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <section className="bg-navy-grid pb-14 pt-32 text-white lg:pt-36">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "Refund Policy" }]} />
          <h1 className="font-display text-3xl font-bold sm:text-5xl">Refund Policy</h1>
          <p className="mt-3 text-sm text-slate-300">Last updated: January 1, 2027</p>
        </div>
      </section>

      <article className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-4xl space-y-8 px-4 text-sm leading-relaxed text-slate-700 sm:px-6 sm:text-base lg:px-8">
          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">1. No Payments Collected via This Website</h2>
            <p className="mt-2">
              This website does not process online checkout payments or collect
              subscription charges. Enquiries and VYOM BusinessOS pilot requests are
              free to submit.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">2. Custom Service Engagements</h2>
            <p className="mt-2">
              For approved software, website, AI, or automation projects, payment
              schedules, milestone approvals, cancellation terms, and refund
              eligibility are explicitly agreed in the signed project proposal before
              work begins. Completed and approved milestones are generally
              non-refundable; unused advance balances for unstarted work are
              evaluated fairly according to the written engagement scope.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">3. Third-Party Costs</h2>
            <p className="mt-2">
              Domains, hosting add-ons, paid APIs, payment gateway fees, or external
              licenses purchased directly in a client&apos;s own account are governed
              by the respective third-party provider&apos;s refund rules.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">4. Questions</h2>
            <p className="mt-2">
              If you have billing or scope questions on an active engagement, please
              contact us directly using the details shared in your written proposal
              or via our Contact page.
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
