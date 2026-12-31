import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How VYOM Websolutions collects, protects, and handles enquiry, pilot request, and message data.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy-policy" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <section className="bg-navy-grid pb-14 pt-32 text-white lg:pt-36">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
          <h1 className="font-display text-3xl font-bold sm:text-5xl">Privacy Policy</h1>
          <p className="mt-3 text-sm text-slate-300">Last updated: January 1, 2027</p>
        </div>
      </section>

      <article className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-4xl space-y-8 px-4 text-sm leading-relaxed text-slate-700 sm:px-6 sm:text-base lg:px-8">
          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">1. Overview</h2>
            <p className="mt-2">
              VYOM Websolutions respects your privacy. This policy explains what
              information is collected when you submit a project enquiry, BusinessOS
              pilot request, or general message through this website.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">2. Information We Collect</h2>
            <p className="mt-2">
              We collect only the details you voluntarily submit in our forms — such
              as your name, business name, email address, optional phone number,
              service interest, budget range, and message content — together with
              your consent confirmation. To prevent spam without storing raw IP
              addresses, our submission endpoint computes a temporary salted SHA-256
              hash solely for rate limiting and automatically removes entries older
              than 24 hours.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">3. How We Use Information</h2>
            <p className="mt-2">
              Submitted information is used exclusively to review and respond to
              your enquiry, evaluate BusinessOS pilot access interest, or follow up
              on collaboration requests. We do not sell, rent, or publicly display
              customer enquiries.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">4. Security &amp; Access Controls</h2>
            <p className="mt-2">
              Records are stored in a managed PostgreSQL database (Supabase)
              protected by strict Row Level Security (RLS). Public visitors cannot
              read or modify stored enquiries, pilot requests, or messages. Only
              authenticated, authorized administrators can review submissions.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">5. Third-Party Services</h2>
            <p className="mt-2">
              Hosting is provided via Cloudflare Pages and database/authentication
              services via Supabase. When enabled by configuration, Cloudflare
              Turnstile assists with bot verification and Resend delivers optional
              internal enquiry notifications. External WhatsApp links open only if
              you choose to click them.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-950">6. Data Requests</h2>
            <p className="mt-2">
              To request access to, correction of, or deletion of information you
              previously submitted, please reach out through our Contact page with
              the email address used in your original submission.
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
