import type { Metadata } from "next"
import ContactPage from "./contact-client"
import { getBrandPartners } from "@/lib/content"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & Collaboration",
  description:
    "Get in touch with Nestor Anyanwu (Nestor Cyber) for software engineering, AI workflows, product & IT consulting, UI/UX design, speaking engagements, DevRel, and community initiatives.",
  path: "/contact",
  keywords: [
    "Contact Nestor Anyanwu",
    "Contact Nestor Cyber",
    "Hire Software Engineer",
    "IT Consulting",
    "Speaking Engagements",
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
