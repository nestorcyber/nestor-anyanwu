"use client"

import SegmentError from "@/components/shared/segment-error"

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <SegmentError
      title="Admin view failed to load"
      description="An unexpected error occurred in the dashboard. Try again or return to the admin home."
      backHref="/admin"
      backLabel="Admin Home"
      reset={reset}
    />
  )
}
