import type { Metadata } from "next"
import Link from "next/link"
import Footer from "@/components/footer"
import SectionContainer from "@/components/shared/section-container"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How Nestor Anyanwu collects, uses, stores, and protects personal data in accordance with the Nigeria Data Protection Act (NDPA) 2023.",
  path: "/privacy",
})

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: "/" },
          { name: "Privacy Policy", path: "/privacy" },
        ])}
      />
      <main className="min-h-screen bg-background text-foreground pt-18 sm:pt-20 md:pt-22 pb-20">
        <SectionContainer className="max-w-4xl space-y-10">
          <header className="space-y-3 border-b border-border pb-6">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#0056D2] dark:text-[#60A5FA] block">
              Legal &amp; Data Protection
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-sm text-muted-foreground">
              Last updated: December 20, 2026
            </p>
          </header>

          <div className="space-y-8 text-sm sm:text-base leading-relaxed text-foreground/90">
            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">1. Overview &amp; Data Controller</h2>
              <p>
                This website (<strong className="font-semibold">www.nestor.name.ng</strong>) is operated by{" "}
                <strong className="font-semibold">Nestor Anyanwu</strong>. I am committed to protecting your personal
                data in compliance with the <strong className="font-semibold">Nigeria Data Protection Act (NDPA) 2023</strong>{" "}
                and applicable international privacy standards.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">2. Data Collected &amp; Purpose</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong className="font-semibold">Contact Form:</strong> Name, email address, phone (optional),
                  organization (optional), service interest, and message content. Used strictly to respond to your inquiry.
                </li>
                <li>
                  <strong className="font-semibold">Newsletter Subscription:</strong> Email address stored in our
                  subscriber database with your consent to send occasional articles, updates, and announcements.
                </li>
                <li>
                  <strong className="font-semibold">Analytics (Optional):</strong> Aggregated traffic metrics via Google
                  Analytics 4 are only loaded after you click <em>Accept</em> on the cookie banner. Privacy-friendly Vercel
                  Analytics may collect cookieless page-view performance metrics.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">3. Lawful Basis &amp; Third-Party Processors</h2>
              <p>
                Personal data is processed on the lawful basis of your explicit <strong className="font-semibold">consent</strong>{" "}
                (contact and newsletter forms, optional analytics) and <strong className="font-semibold">legitimate interest</strong>{" "}
                (security, rate limiting, and site reliability). Trusted infrastructure processors include:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong className="font-semibold">Vercel Inc.</strong> — Hosting, edge delivery, and serverless execution.</li>
                <li><strong className="font-semibold">Supabase Inc.</strong> — Encrypted database storage (content &amp; newsletter subscribers).</li>
                <li><strong className="font-semibold">Brevo (Sendinblue)</strong> — Transactional SMTP email delivery for contact inquiries.</li>
                <li><strong className="font-semibold">Cloudinary Ltd.</strong> — Optimized image hosting and CDN delivery.</li>
                <li><strong className="font-semibold">Google LLC</strong> — Google Analytics 4 (only if you opt in).</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">4. Data Retention &amp; Cross-Border Transfers</h2>
              <p>
                Contact inquiries are retained only as long as necessary to address your request and follow-up
                correspondence. Newsletter emails are retained until you unsubscribe or request deletion. Some processors
                listed above may store or process data outside Nigeria under industry-standard contractual and security
                safeguards.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">5. Your Rights Under the NDPA</h2>
              <p>
                You have the right to request access, correction, deletion, restriction of processing, data portability, or
                withdrawal of consent for your personal data. You may also lodge a complaint with the Nigeria Data
                Protection Commission (NDPC).
              </p>
              <p>
                To exercise any right, email{" "}
                <a
                  href="mailto:contact@nestor.name.ng"
                  className="text-[#0056D2] dark:text-[#60A5FA] font-semibold underline underline-offset-2"
                >
                  contact@nestor.name.ng
                </a>{" "}
                or use the{" "}
                <Link
                  href="/contact"
                  className="text-[#0056D2] dark:text-[#60A5FA] font-semibold underline underline-offset-2"
                >
                  contact page
                </Link>
                .
              </p>
            </section>
          </div>
        </SectionContainer>
      </main>
      <Footer />
    </>
  )
}
