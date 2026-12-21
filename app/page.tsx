import { Metadata } from "next"
import HomeHero from "@/components/home-hero"
import DribbbleCarousel, { CarouselItem } from "@/components/dribbble-carousel"
import PersonalPhilosophy from "@/components/home/personal-philosophy"
import ExpandingEndeavors from "@/components/home/expanding-endeavors"
import FeaturedPortfolio from "@/components/home/featured-portfolio"
import ImpactSection from "@/components/impact-section"
import QuoteSection from "@/components/home/quote-section"
import FeaturedCommunity from "@/components/home/featured-community"
import LatestJournal from "@/components/home/latest-journal"
import TestimonialsSection from "@/components/home/testimonials-section"
import TrustedBrands from "@/components/home/trusted-brands"
import HomeCTA from "@/components/home/home-cta"
import Footer from "@/components/footer"
import { getBrandPartners } from "@/lib/content"
import { ScrollReveal } from "@/components/motion"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildPageMetadata, buildWebSiteJsonLd } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  title: SITE_IDENTITY.defaultTitle,
  absoluteTitle: true,
  description: SITE_IDENTITY.defaultDescription,
  path: "/",
  keywords: [
    "Tech Advocate",
    "AI Generalist",
    "Software Engineer",
    "IT Consulting",
    "Developer Relations",
    "Community Building",
    "Technology Volunteering",
    "Practical AI Systems",
    "Artificial Intelligence",
    "Scalable Software Solutions",
    "Product Development",
    "Ingenious Designer",
    "Collaborative Tech Ecosystems",
  ],
})

export default async function Home() {
  const brandPartners = await getBrandPartners()

  const carouselItems: CarouselItem[] = [
    {
      id: "certifications",
      title: "Licenses & Certifications",
      subtitle: "Verified credentials, technical certifications, and specialized proficiencies in AI and software engineering.",
      image: "https://res.cloudinary.com/z3wgqisj/image/upload/v1787837061/nestor/certificates/ieee-cert.jpg",
      link: "/certifications",
      accentColor: "#0284c7",
      badge: "Certifications",
    },
    {
      id: "memberships",
      title: "Professional Memberships & Affiliations",
      subtitle: "Accredited memberships, industry councils, and professional associations shaping tech policy & AI.",
      image: "https://res.cloudinary.com/z3wgqisj/image/upload/v1787837125/nestor/gallery/futo-1.jpg",
      link: "/memberships",
      accentColor: "#8b5cf6",
      badge: "Professional Membership",
    },
    {
      id: "gallery",
      title: "Visual Moments & Event Highlights",
      subtitle: "A visual archive documenting developer conferences, tech summits, workshops, and milestones.",
      image: "https://res.cloudinary.com/z3wgqisj/image/upload/v1787837144/nestor/gallery/gida-large-group.jpg",
      link: "/gallery",
      accentColor: "#059669",
      badge: "Gallery",
    },
    {
      id: "articles",
      title: "Articles, Insights & Perspectives",
      subtitle: "In-depth thoughts on software engineering, artificial intelligence, design, product development, and tech advocacy.",
      image: "https://res.cloudinary.com/z3wgqisj/image/upload/v1787837171/nestor/gallery/tech-nexus-me.jpg",
      link: "/journal",
      accentColor: "#e11d48",
      badge: "Articles",
    },
    {
      id: "projects",
      title: "Featured Projects & Case Studies",
      subtitle: "Production software systems, web applications, enterprise design architectures, and technical delivery.",
      image: "https://res.cloudinary.com/z3wgqisj/image/upload/v1785966495/nestor/gallery/techadv1_dyclrm.jpg",
      link: "/projects",
      accentColor: "#0056D2",
      badge: "Projects",
    },
  ]

  return (
    <main className="min-h-screen bg-background">
      <JsonLd id="schema-org-website" data={buildWebSiteJsonLd()} />
      {/* 1. Hero */}
      <HomeHero />

      {/* 2. Trusted Brand Logos Carousel */}
      <TrustedBrands brands={brandPartners} />

      {/* 3. Featured Quote */}
      <QuoteSection
        quote="Part of my dream is to build a tech ecosystem that is truly accessible, Inclusive, and Collaborative where anyone can Thrive."
        authorName="Nestor Anyanwu"
      />

      {/* 3. Personal Philosophy ("Why I Build") */}
      <PersonalPhilosophy />

      {/* 5. Get To Know & Profile Overview */}
      <ImpactSection
        category="GET TO KNOW"
        title="Building Software, Teams & Tech Communities That Thrive"
        description="Whether I'm building reliable software and AI tools, designing products, advising teams, or volunteering in tech communities, one goal drives everything I do: creating real impact and helping more people succeed in tech."
        ctaText="Discover More"
        ctaLink="/about"
        pillars={[
          "Building scalable software, modern web apps, and practical AI tools",
          "Leading national ICT strategy and student developer programs",
          "Growing developer communities through summits, bootcamps, and hackathons",
          "Helping startups and businesses with product strategy and IT consulting",
          "Mentoring young builders and opening doors into tech through volunteering",
        ]}
      />

      {/* 5. Core Focus */}
      <ExpandingEndeavors />

      {/* 7. Selected Work & Engineering */}
      {/* @ts-expect-error Async Server Component */}
      <FeaturedPortfolio />

      {/* 8. Featured Community Work */}
      <FeaturedCommunity />

      {/* 9. Latest Journal Articles & Essays */}
      {/* @ts-expect-error Async Server Component */}
      <LatestJournal />

      {/* 10. Social Proof & Testimonials */}
      <TestimonialsSection />

      {/* 11. Featured Highlights Carousel (Moved down immediately before HomeCTA) */}
      <section className="w-full border-b border-border/60 bg-background py-8 md:py-10">
        <ScrollReveal className="site-container text-center mb-8 space-y-3">
          <h2 className="text-3xl md:text-5xl font-extrabold text-foreground tracking-tight">
            Featured Highlights
          </h2>
          <p className="text-sm md:text-base text-muted-foreground font-light max-w-2xl mx-auto leading-relaxed">
            Featured software and visual designs.
          </p>
          <div className="h-1 w-16 bg-accent mx-auto mt-3" />
        </ScrollReveal>
        <DribbbleCarousel items={carouselItems} />
      </section>

      {/* 12. Call To Action */}
      <HomeCTA />

      {/* 13. Footer */}
      <Footer />
    </main>
  )
}
