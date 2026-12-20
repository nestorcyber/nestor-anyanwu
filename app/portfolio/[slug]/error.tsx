"use client"

import SegmentError from "@/components/shared/segment-error"

export default function PortfolioProjectError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <SegmentError
      title="Project could not be loaded"
      description="Something went wrong while loading this case study. You can try again or return to the portfolio."
      backHref="/portfolio"
      backLabel="Back to Portfolio"
      reset={reset}
    />
  )
}
