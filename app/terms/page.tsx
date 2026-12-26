import type { Metadata } from "next"
import Link from "next/link"
import Footer from "@/components/footer"
import SectionContainer from "@/components/shared/section-container"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use",
  description:
    "Terms governing the use of Nestor Anyanwu's personal website, portfolio, journal articles, and public resources.",
  path: "/terms",
})

export default function TermsOfUsePage() {
  return (
    <>
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: "/" },
          { name: "Terms of Use", path: "/terms" },
        ])}
      />
      <main className="min-h-screen bg-background text-foreground pt-18 sm:pt-20 md:pt-22 pb-20">
        <SectionContainer className="max-w-4xl space-y-10">
          <header className="space-y-3 border-b border-border pb-6">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#0056D2] dark:text-[#60A5FA] block">
              Legal
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading tracking-tight">
              Terms of Use
            </h1>
            <p className="text-sm text-muted-foreground">
              Last updated: December 20, 2026
            </p>
          </header>

          <div className="space-y-8 text-sm sm:text-base leading-relaxed text-foreground/90">
            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">1. Acceptance of Terms</h2>
              <p>
                By accessing or using <strong className="font-semibold">www.nestor.name.ng</strong>, you agree to these
                Terms of Use and our{" "}
                <Link
                  href="/privacy"
                  className="text-[#0056D2] dark:text-[#60A5FA] font-semibold underline underline-offset-2"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">2. Intellectual Property</h2>
              <p>
                Unless otherwise stated, all original articles, case studies, designs, graphics, photography, and code
                samples on this site are the intellectual property of Nestor Anyanwu. You may share links and brief
                attributed excerpts, but may not republish full works without written permission.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">3. Acceptable Use</h2>
              <p>
                You agree not to misuse the site, attempt unauthorized access to administrative routes or APIs, submit
                automated spam through forms, or interfere with site availability.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">4. External Links &amp; Disclaimer</h2>
              <p>
                This website links to third-party sites (such as GitHub, LinkedIn, and external project demos). I am not
                responsible for the content or privacy practices of external websites. All content is provided on an
                &ldquo;as is&rdquo; basis for informational purposes without warranties of any kind.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold font-heading">5. Contact</h2>
              <p>
                Questions regarding these terms may be sent to{" "}
                <a
                  href="mailto:contact@nestor.name.ng"
                  className="text-[#0056D2] dark:text-[#60A5FA] font-semibold underline underline-offset-2"
                >
                  contact@nestor.name.ng
                </a>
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
