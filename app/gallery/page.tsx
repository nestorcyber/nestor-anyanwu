import type { Metadata } from "next"
import GalleryPageClient from "./gallery-client"
import { getGalleryImages } from "@/lib/content"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  title: "Visual Gallery — Conferences, DevRel & Volunteering",
  description:
    "A visual archive documenting Nestor Anyanwu's (Nestor Cyber) speaking engagements, developer conferences, hackathons, engineering workshops, and tech advocacy milestones.",
  path: "/gallery",
  keywords: [
    "Visual Gallery",
    "Speaking Engagements",
    "Developer Relations",
    "Technology Volunteering",
    "Tech Advocate",
    "Hackathons",
  ],
})

export default async function Page() {
  const images = await getGalleryImages()
  return (
    <>
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: "/" },
          { name: "Gallery", path: "/gallery" },
        ])}
      />
      <GalleryPageClient initialImages={images} />
    </>
  )
}
