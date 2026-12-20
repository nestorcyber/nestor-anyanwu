/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production"

function getSupabaseOrigin() {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  if (!raw) return "https://*.supabase.co"
  try {
    return new URL(raw).origin
  } catch {
    return "https://*.supabase.co"
  }
}

const supabaseOrigin = getSupabaseOrigin()

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"} https://www.googletagmanager.com https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://res.cloudinary.com https://hebbkx1anhila5yf.public.blob.vercel-storage.com https://api.iconify.design https://cdn.simpleicons.org https://www.google-analytics.com https://www.googletagmanager.com",
  "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net https://db.onlinewebfonts.com",
  `connect-src 'self' ${supabaseOrigin} https://api.cloudinary.com https://api.iconify.design https://www.google-analytics.com https://www.googletagmanager.com https://vitals.vercel-insights.com`,
  "media-src 'self' https://res.cloudinary.com https://hebbkx1anhila5yf.public.blob.vercel-storage.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ")

const nextConfig = {
  compress: true,
  outputFileTracingRoot: process.cwd(),
  serverExternalPackages: ["isomorphic-dompurify"],
  outputFileTracingExcludes: {
    "*": [
      "node_modules/@swc/**/*",
      "node_modules/esbuild/**/*",
      "node_modules/typescript/**/*",
      "node_modules/eslint/**/*",
      "node_modules/@eslint/**/*",
      "node_modules/tailwindcss/**/*",
      "node_modules/@tailwindcss/**/*",
      "node_modules/postcss/**/*",
      "node_modules/@types/**/*",
      ".git/**/*",
      ".next/cache/**/*",
      "scripts/**/*",
      "supabase/**/*",
      "**/*.map",
      "**/*.d.ts",
      "AGENTS.md",
      "README.md",
      "CMS_DOCUMENTATION.md",
    ],
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "date-fns",
      "recharts",
      "clsx",
      "tailwind-merge",
    ],
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hebbkx1anhila5yf.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/home",
        destination: "/",
        permanent: true,
      },
      {
        source: "/work",
        destination: "/portfolio",
        permanent: true,
      },
      {
        source: "/volunteer",
        destination: "/community",
        permanent: true,
      },
      {
        source: "/volunteering",
        destination: "/community",
        permanent: true,
      },
      {
        source: "/blog",
        destination: "/journal",
        permanent: true,
      },
      {
        source: "/articles",
        destination: "/journal",
        permanent: true,
      },
      {
        source: "/portfolio/projects",
        destination: "/projects",
        permanent: true,
      },
      {
        source: "/portfolio/certifications",
        destination: "/certifications",
        permanent: true,
      },
      {
        source: "/portfolio/experience",
        destination: "/experience",
        permanent: true,
      },
      {
        source: "/portfolio/memberships",
        destination: "/memberships",
        permanent: true,
      },
      {
        source: "/affiliations",
        destination: "/memberships",
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy,
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/_next/image(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ]
  },
}

export default nextConfig
