import type { Metadata } from "next"
import { getCommunityEntries } from "@/lib/content"
import RoadmapClient from "./roadmap-client"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  title: "Community & Volunteering Roadmap",
  description:
    "A chronological roadmap documenting Nestor Anyanwu's (Nestor Cyber) technology volunteering, student engineering chapters, developer conferences, and tech advocacy.",
  path: "/community/roadmap",
  keywords: [
    "Community Roadmap",
    "Technology Volunteering",
    "Tech Advocacy",
    "Developer Relations",
    "Collaborative Tech Ecosystems",
  ],
})

export default async function CommunityRoadmapPage() {
  // Source directly from the Community & Advocacy Initiatives database / CMS section
  const communityEntries = await getCommunityEntries()

  return (
    <>
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: "/" },
          { name: "Community", path: "/community" },
          { name: "Roadmap", path: "/community/roadmap" },
        ])}
      />
      <RoadmapClient entries={communityEntries} />
    </>
  )
}
