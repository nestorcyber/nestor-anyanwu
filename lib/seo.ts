import type { Metadata } from "next"
import { getSocialShareImageUrl } from "@/lib/cloudinary"

function normalizeCanonicalOrigin(raw: string): string {
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  try {
    const parsed = new URL(withProtocol)
    if (parsed.hostname.toLowerCase() === "nestor.name.ng") {
      parsed.protocol = "https:"
      parsed.hostname = "www.nestor.name.ng"
    }
    return parsed.origin
  } catch {
    return withProtocol.replace(/\/+$/, "")
  }
}

function resolveSiteOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) {
    return normalizeCanonicalOrigin(explicit)
  }
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (vercelProd) {
    return normalizeCanonicalOrigin(vercelProd)
  }
  return "https://www.nestor.name.ng"
}

const RESOLVED_ORIGIN = resolveSiteOrigin()

export const SITE_IDENTITY = {
  name: "Nestor Anyanwu",
  alternateName: "Nestor Cyber",
  alternateNames: ["Nestor Cyber", "Nestor", "Anyanwu Nestor Ifeanyi"] as const,
  origin: RESOLVED_ORIGIN,
  homepageUrl: `${RESOLVED_ORIGIN}/`,
  role: "Tech Advocate, AI Generalist, Software Engineer & Ingenious Designer",
  defaultTitle: "Nestor Anyanwu | Tech Advocate, AI Generalist, Software Engineer & Designer",
  defaultDescription:
    "Nestor Anyanwu (Nestor Cyber) is a Tech Advocate, AI Generalist, and Software Engineer driving innovation across industries through IT consulting, developer relations, community building, volunteering, practical AI systems, scalable software solutions, product development, ingenious design, and collaborative tech ecosystems.",
  twitterHandle: "@nestorcyber",
  locale: "en_NG",
  defaultOgImage:
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/OG%20quote-BHHcl2O0kvGuuo2DaGtrRhPArOE0Ph.jpg",
  defaultOgImageAlt:
    "Nestor Anyanwu — Tech Advocate, AI Generalist, Software Engineer & Ingenious Designer",
  portraitImage:
    "https://res.cloudinary.com/z3wgqisj/image/upload/v1787007449/nestor/hero/DSC_5940_1_2_ee43kp.jpg",
  sameAs: [
    "https://linkedin.com/in/nestoranyanwu",
    "https://github.com/nestorcyber",
    "https://twitter.com/nestorcyber",
    "https://behance.net/nestorcyber",
  ] as const,
} as const

export const PERSON_SCHEMA_ID = `${SITE_IDENTITY.origin}/#person`
export const WEBSITE_SCHEMA_ID = `${SITE_IDENTITY.origin}/#website`

/**
 * Normalizes a route path to its canonical HTTPS www URL.
 * Homepage uses trailing slash ("https://www.nestor.name.ng/"),
 * inner routes omit trailing slashes ("https://www.nestor.name.ng/about").
 */
export function getCanonicalUrl(path = "/"): string {
  const trimmed = path.trim()
  if (!trimmed || trimmed === "/") {
    return SITE_IDENTITY.homepageUrl
  }
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`
  const withoutTrailing = normalized.replace(/\/+$/, "")
  return `${SITE_IDENTITY.origin}${withoutTrailing}`
}

export interface PageMetadataOptions {
  /** Page-specific title (without trailing "| Nestor Anyanwu" unless absoluteTitle is true) */
  title: string
  /** Set true on homepage to bypass the layout "%s | Nestor Anyanwu" template */
  absoluteTitle?: boolean
  description: string
  /** Canonical path such as "/about" or "/" */
  path: string
  image?: string | null
  imageAlt?: string
  type?: "website" | "article" | "profile"
  publishedTime?: string
  authors?: string[]
  keywords?: string[]
  noIndex?: boolean
}

/**
 * Generates complete, consistent page metadata so Next.js shallow merging
 * never drops og:site_name, og:image, twitter:card, or canonical URLs.
 */
export function buildPageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  image,
  imageAlt,
  type = "website",
  publishedTime,
  authors,
  keywords,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const canonicalUrl = getCanonicalUrl(path)
  const fullSocialTitle = absoluteTitle
    ? title
    : `${title} | ${SITE_IDENTITY.name}`

  const resolvedImage = image
    ? getSocialShareImageUrl(image, SITE_IDENTITY.origin, SITE_IDENTITY.defaultOgImage)
    : SITE_IDENTITY.defaultOgImage
  const resolvedImageAlt = imageAlt || fullSocialTitle

  const mergedKeywords = Array.from(
    new Set([
      ...(keywords || []),
      SITE_IDENTITY.name,
      SITE_IDENTITY.alternateName,
      "Nestor",
    ])
  )

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: mergedKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    openGraph: {
      type,
      locale: SITE_IDENTITY.locale,
      url: canonicalUrl,
      siteName: SITE_IDENTITY.name,
      title: fullSocialTitle,
      description,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && authors ? { authors } : {}),
      images: [
        {
          url: resolvedImage,
          width: 1200,
          height: 630,
          alt: resolvedImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullSocialTitle,
      description,
      site: SITE_IDENTITY.twitterHandle,
      creator: SITE_IDENTITY.twitterHandle,
      images: [resolvedImage],
    },
  }
}

/**
 * Single authoritative WebSite schema — render on the homepage ONLY.
 */
export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_SCHEMA_ID,
    name: SITE_IDENTITY.name,
    alternateName: SITE_IDENTITY.alternateName,
    url: SITE_IDENTITY.homepageUrl,
    description: SITE_IDENTITY.defaultDescription,
    inLanguage: "en",
    publisher: {
      "@id": PERSON_SCHEMA_ID,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_IDENTITY.origin}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  }
}

/**
 * Authoritative Person schema identifying Nestor Anyanwu.
 */
export function buildPersonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_SCHEMA_ID,
    name: SITE_IDENTITY.name,
    alternateName: [...SITE_IDENTITY.alternateNames],
    url: SITE_IDENTITY.homepageUrl,
    image: SITE_IDENTITY.portraitImage,
    jobTitle: SITE_IDENTITY.role,
    description: SITE_IDENTITY.defaultDescription,
    alumniOf: {
      "@type": "EducationalOrganization",
      name: "Federal University of Technology Owerri (FUTO)",
    },
    sameAs: [...SITE_IDENTITY.sameAs],
    knowsAbout: [
      "Tech Advocacy",
      "AI Generalist",
      "Software Engineering",
      "IT Consulting",
      "Developer Relations",
      "Community Building",
      "Technology Volunteering",
      "Artificial Intelligence",
      "AI Systems & Automation",
      "Scalable Software Solutions",
      "Web Development",
      "Product Development",
      "Design",
      "Collaborative Tech Ecosystems",
    ],
  }
}

/**
 * ProfilePage schema for the About / Biography page.
 */
export function buildProfilePageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${getCanonicalUrl("/about")}#profilepage`,
    url: getCanonicalUrl("/about"),
    name: `About ${SITE_IDENTITY.name}`,
    description:
      "Biography, mission, and impact pillars of Nestor Anyanwu — Tech Advocate, AI Generalist, and Software Engineer driving IT consulting, developer relations, community building, volunteering, practical AI systems, scalable software solutions, and collaborative tech ecosystems.",
    isPartOf: {
      "@id": WEBSITE_SCHEMA_ID,
    },
    mainEntity: {
      "@id": PERSON_SCHEMA_ID,
    },
  }
}

export interface BreadcrumbItem {
  name: string
  path: string
}

/**
 * BreadcrumbList schema for inner and detail pages.
 */
export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: getCanonicalUrl(item.path),
    })),
  }
}

/**
 * Article schema for Journal essays and Community stories.
 */
export function buildArticleJsonLd(options: {
  title: string
  description: string
  path: string
  image?: string | null
  datePublished?: string | null
  authorName?: string | null
  section?: string | null
  keywords?: string[]
}) {
  const url = getCanonicalUrl(options.path)
  const image = getSocialShareImageUrl(
    options.image,
    SITE_IDENTITY.origin,
    SITE_IDENTITY.defaultOgImage
  )

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: options.title,
    description: options.description,
    image: [image],
    url,
    inLanguage: "en",
    ...(options.datePublished ? { datePublished: options.datePublished } : {}),
    ...(options.section ? { articleSection: options.section } : {}),
    ...(options.keywords && options.keywords.length > 0
      ? { keywords: options.keywords.join(", ") }
      : {}),
    author: {
      "@type": "Person",
      "@id": PERSON_SCHEMA_ID,
      name: options.authorName || SITE_IDENTITY.name,
      alternateName: SITE_IDENTITY.alternateName,
      url: SITE_IDENTITY.homepageUrl,
    },
    publisher: {
      "@type": "Person",
      "@id": PERSON_SCHEMA_ID,
      name: SITE_IDENTITY.name,
      alternateName: SITE_IDENTITY.alternateName,
      url: SITE_IDENTITY.homepageUrl,
    },
    isPartOf: {
      "@id": WEBSITE_SCHEMA_ID,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  }
}

/**
 * CreativeWork schema for Portfolio / Project case study pages.
 */
export function buildProjectJsonLd(options: {
  title: string
  description: string
  path: string
  image?: string | null
  dateCreated?: string | null
  category?: string | null
  technologies?: string[]
}) {
  const url = getCanonicalUrl(options.path)
  const image = getSocialShareImageUrl(
    options.image,
    SITE_IDENTITY.origin,
    SITE_IDENTITY.defaultOgImage
  )

  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#project`,
    name: options.title,
    description: options.description,
    url,
    image,
    ...(options.dateCreated ? { dateCreated: options.dateCreated } : {}),
    ...(options.category ? { genre: options.category } : {}),
    ...(options.technologies && options.technologies.length > 0
      ? { keywords: options.technologies.join(", ") }
      : {}),
    creator: {
      "@type": "Person",
      "@id": PERSON_SCHEMA_ID,
      name: SITE_IDENTITY.name,
      alternateName: SITE_IDENTITY.alternateName,
      url: SITE_IDENTITY.homepageUrl,
    },
    isPartOf: {
      "@id": WEBSITE_SCHEMA_ID,
    },
  }
}
