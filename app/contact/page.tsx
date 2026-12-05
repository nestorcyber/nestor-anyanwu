import type { Metadata } from "next"
import ContactPage from "./contact-client"
import { getBrandPartners } from "@/lib/content"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & Collaboration",
  description:
    "Connect with Nestor Anyanwu (Nestor Cyber) for scalable software solutions, web development, product development, IT consulting, design, developer relations, and tech advocacy speaking.",
  path: "/contact",
  keywords: [
    "Contact Nestor Anyanwu",
    "Software Engineer",
    "IT Consulting",
    "Product Development",
    "Web Development",
    "Developer Relations",
    "Tech Advocate",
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
