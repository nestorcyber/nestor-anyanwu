import type { MetadataRoute } from "next"
import { SITE_IDENTITY } from "@/lib/seo"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/search"],
      },
    ],
    sitemap: `${SITE_IDENTITY.origin}/sitemap.xml`,
    host: SITE_IDENTITY.origin,
  }
}
