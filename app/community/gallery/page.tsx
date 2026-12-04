import type { Metadata } from "next"
import GalleryPageClient from "@/app/gallery/gallery-client"
import { getVolunteeringImages } from "@/lib/content"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  title: "Volunteering & Community Gallery",
  description:
    "Explore community group moments, student leadership summits, technical workshops, and volunteering impact by Nestor Anyanwu (Nestor Cyber).",
  path: "/community/gallery",
  keywords: ["Volunteering Gallery", "Community Events", "Tech Workshops"],
})

export default async function VolunteeringGalleryPage() {
  const images = await getVolunteeringImages()

  return (
    <>
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: "/" },
          { name: "Community", path: "/community" },
          { name: "Gallery", path: "/community/gallery" },
        ])}
      />
      <GalleryPageClient
        initialImages={images}
        title="Volunteering Gallery"
        description="A visual archive documenting community group moments, event operations, technical workshops, hackathons, and on-ground volunteer impact."
      />
    </>
  )
}
