import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you are looking for does not exist. Return to Nestor Anyanwu's official website.",
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      <div className="space-y-6 max-w-lg">
        {/* Large 404 */}
        <div className="text-[120px] md:text-[180px] font-black text-foreground/5 leading-none select-none">
          404
        </div>
        <div className="-mt-8 space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-accent block">Page Not Found</span>
          <h1 className="text-2xl md:text-4xl font-extrabold text-foreground tracking-tight">
            This page doesn&apos;t exist
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
            The link you followed may be broken, or the page may have been removed. Let&apos;s get you back on track.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="text-xs font-bold uppercase tracking-widest rounded-2xl bg-[#0056D2] text-white px-8 py-3.5 transition-all hover:bg-[#0044a8] cursor-pointer inline-flex items-center justify-center"
          >
            Go Home
          </Link>
          <Link
            href="/portfolio"
            className="text-xs font-bold uppercase tracking-widest rounded-2xl border border-foreground/40 hover:border-[#0056D2] hover:text-[#0056D2] px-8 py-3.5 transition-all cursor-pointer text-foreground inline-flex items-center justify-center"
          >
            View Portfolio
          </Link>
        </div>

        <div className="pt-4 text-xs text-muted-foreground">
          Or{" "}
          <Link
            href="/search"
            className="text-[#0056D2] dark:text-[#60A5FA] font-semibold underline underline-offset-2"
          >
            search the site
          </Link>
        </div>
      </div>
    </main>
  )
}
