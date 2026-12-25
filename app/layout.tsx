import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Plus_Jakarta_Sans } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import SiteShell from "@/components/site-shell"
import { ThemeProvider } from "@/components/theme-provider"
import GoogleAnalytics from "@/components/analytics/google-analytics"
import CookieConsentBanner from "@/components/analytics/cookie-consent"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildPersonJsonLd, getCanonicalUrl } from "@/lib/seo"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
})

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_IDENTITY.origin),
  title: {
    default: SITE_IDENTITY.defaultTitle,
    template: `%s | ${SITE_IDENTITY.name}`,
  },
  description: SITE_IDENTITY.defaultDescription,
  applicationName: SITE_IDENTITY.name,
  keywords: [
    "Nestor Anyanwu",
    "Nestor Cyber",
    "Tech Advocate",
    "AI Generalist",
    "Software Engineer",
    "IT Consulting",
    "Developer Relations",
    "Community Building",
    "Technology Volunteering",
    "Volunteering",
    "Practical AI Systems",
    "Artificial Intelligence",
    "Scalable Software Solutions",
    "Product Development",
    "Web Development",
    "Ingenious Designer",
    "Design",
    "Collaborative Tech Ecosystems",
  ],
  authors: [{ name: SITE_IDENTITY.name, url: SITE_IDENTITY.homepageUrl }],
  creator: SITE_IDENTITY.name,
  publisher: SITE_IDENTITY.name,
  alternates: {
    types: {
      "application/rss+xml": [
        {
          url: getCanonicalUrl("/feed.xml"),
          title: `${SITE_IDENTITY.name} — Journal RSS Feed`,
        },
      ],
    },
  },
  icons: {
    icon: [
      {
        url: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/favicon.ico",
        type: "image/x-icon",
      },
      {
        url: SITE_IDENTITY.portraitImage,
        sizes: "any",
      },
    ],
    shortcut: "/favicon.ico",
    apple: [
      {
        url: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        url: SITE_IDENTITY.portraitImage,
        sizes: "180x180",
      },
    ],
  },
  openGraph: {
    type: "website",
    locale: SITE_IDENTITY.locale,
    url: SITE_IDENTITY.homepageUrl,
    siteName: SITE_IDENTITY.name,
    title: SITE_IDENTITY.defaultTitle,
    description: SITE_IDENTITY.defaultDescription,
    images: [
      {
        url: SITE_IDENTITY.defaultOgImage,
        width: 1200,
        height: 630,
        alt: SITE_IDENTITY.defaultOgImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_IDENTITY.defaultTitle,
    description: SITE_IDENTITY.defaultDescription,
    images: [SITE_IDENTITY.defaultOgImage],
    site: SITE_IDENTITY.twitterHandle,
    creator: SITE_IDENTITY.twitterHandle,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const jsonLdPerson = buildPersonJsonLd()

  return (
    <html
      lang="en"
      className={`bg-background ${inter.variable} ${plusJakartaSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://hebbkx1anhila5yf.public.blob.vercel-storage.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://hebbkx1anhila5yf.public.blob.vercel-storage.com" />
      </head>
      <body className="font-sans antialiased overflow-x-clip">
        <JsonLd id="schema-org-person" data={jsonLdPerson} />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <SiteShell>{children}</SiteShell>
          <Analytics />
          <GoogleAnalytics />
          <CookieConsentBanner />
        </ThemeProvider>
      </body>
    </html>
  )
}
