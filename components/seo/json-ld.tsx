import { safeJsonLd } from "@/lib/security"

export default function JsonLd({
  id,
  data,
}: {
  id?: string
  data: Record<string, unknown>
}) {
  return (
    <script
      id={id}
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: safeJsonLd(data) }}
    />
  )
}
