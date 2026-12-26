import type { Metadata } from "next"
import Link from "next/link"
import Footer from "@/components/footer"
import SectionContainer from "@/components/shared/section-container"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const metadata: Metadata = buildPageMetadata({
  title: "Cookie Notice",
  description:
    "Information about cookies and browser storage used on Nestor Anyanwu's website and how to manage your preferences.",
  path: "/cookies",
})

export default function CookiesPage() {
  return (
    <>
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: "/" },
          { name: "Cookie Notice", path: "/cookies" },
        ])}
      />
      <main className="min-h-screen bg-background text-foreground pt-18 sm:pt-20 md:pt-22 pb-20">
        <SectionContainer className="max-w-4xl space-y-10">
          <header className="space-y-3 border-b border-border pb-6">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#0056D2] dark:text-[#60A5FA] block">
              Legal &amp; Data Protection
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading tracking-tight">
              Cookie Notice
            </h1>
            <p className="text-sm text-muted-foreground">
              Last updated: December 20, 2026
            </p>
          </header>

          <div className="space-y-8 text-sm sm:text-base leading-relaxed text-foreground/90">
            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">1. Essential Storage</h2>
              <p>
                This site uses minimal browser storage solely to remember your light/dark theme preference and your cookie
                consent choice (<code className="font-mono text-sm">nestor_cookie_consent_v1</code>). Essential storage
                cannot be disabled as it supports core site preferences.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">2. Optional Analytics Cookies</h2>
              <p>
                When configured, Google Analytics 4 sets analytics cookies (such as <code className="font-mono text-sm">_ga</code>)
                to measure aggregated page visits and site engagement. These scripts are{" "}
                <strong className="font-semibold">blocked by default</strong> until you explicitly click{" "}
                <em>Accept</em> on the consent banner.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">3. Managing Your Choice</h2>
              <p>
                You can change or withdraw consent at any time by clearing your browser&apos;s site data / local storage
                for <strong className="font-semibold">www.nestor.name.ng</strong>, which will re-display the preference
                banner on your next visit. For privacy questions, visit our{" "}
                <Link
                  href="/privacy"
                  className="text-[#0056D2] dark:text-[#60A5FA] font-semibold underline underline-offset-2"
                >
                  Privacy Policy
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
