import type { Metadata } from "next"
import ContactPage from "./contact-client"
import { getBrandPartners } from "@/lib/content"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & Collaboration",
  description:
    "Connect with Nestor Anyanwu (Nestor Cyber) — Tech Advocate, AI Generalist, and Software Engineer — for IT consulting, developer relations, community building, volunteering, practical AI systems, scalable software solutions, product development, design, and speaking.",
  path: "/contact",
  keywords: [
    "Contact Nestor Anyanwu",
    "Tech Advocate",
    "AI Generalist",
    "Software Engineer",
    "IT Consulting",
    "Developer Relations",
    "Community Building",
    "Technology Volunteering",
    "Product Development",
    "Web Development",
  ],
})

export default async function Page() {
  const brands = await getBrandPartners()
  return (
    <>
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <ContactPage brands={brands} />
    </>
  )
}
