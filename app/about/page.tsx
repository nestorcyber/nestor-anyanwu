import { Metadata } from "next"
import Footer from "@/components/footer"
import Image from "next/image"
import PortfolioCTA from "@/components/portfolio/portfolio-cta"
import { Award, Cpu, Users, Briefcase, HeartHandshake } from "lucide-react"
import { ScrollReveal, ImageReveal } from "@/components/motion"
import JsonLd from "@/components/seo/json-ld"
import {
  SITE_IDENTITY,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildProfilePageJsonLd,
} from "@/lib/seo"

export const metadata: Metadata = buildPageMetadata({
  title: "About — Tech Advocate, AI Generalist & Software Engineer",
  description:
    "Biography and mission of Nestor Anyanwu (Nestor Cyber) — Tech Advocate, AI Generalist, and Software Engineer driving innovation through IT consulting, developer relations, community building, volunteering, practical AI systems, scalable software, product development, ingenious design, and collaborative tech ecosystems.",
  path: "/about",
  type: "profile",
  keywords: [
    "About Nestor Anyanwu",
    "Tech Advocate",
    "AI Generalist",
    "Software Engineer",
    "IT Consulting",
    "Developer Relations",
    "Community Building",
    "Technology Volunteering",
    "Practical AI Systems",
    "Product Development",
    "Ingenious Designer",
    "Collaborative Tech Ecosystems",
  ],
})

export default function AboutPage() {
  const pillars = [
    {
      id: "leadership",
      num: "01",
      title: "Technology & Leadership",
      icon: <Award className="w-6 h-6 text-accent" />,
      tagline: "DIGITAL STRATEGY, ADVOCACY & STUDENT TECH",
      description:
        "As Director of ICT for NACOS National and FUTO chapters, Nestor leads digital strategy, student tech programs, and initiatives that help thousands of aspiring engineers grow.",
      points: [
        "Leading national ICT strategy and student developer programs.",
        "Promoting digital literacy, tech career paths, and online data privacy.",
        "Organizing tech summits, partnerships, and campus digital upgrades.",
      ],
    },
    {
      id: "ai-engineering",
      num: "02",
      title: "AI, Design & Software Engineering",
      icon: <Cpu className="w-6 h-6 text-accent" />,
      tagline: "WEB APPS, PRACTICAL AI & CLEAN DESIGN",
      description:
        "Combining solid software engineering with AI tools and thoughtful design. Nestor builds fast, reliable web apps, integrates AI features, and creates clean visual brands that people trust.",
      points: [
        "Building scalable, production-ready web apps, APIs, and modern interfaces.",
        "Integrating AI models and smart automation into everyday workflows.",
        "Designing user-friendly interfaces, event graphics, and brand identities.",
      ],
    },
    {
      id: "community-devrel",
      num: "03",
      title: "Community & Developer Relations",
      icon: <Users className="w-6 h-6 text-accent" />,
      tagline: "DEVREL, HACKATHONS & BUILDER COMMUNITIES",
      description:
        "Actively growing developer communities across GDG Owerri, IEEE, and NACOS. Nestor supports developers, organizes hackathons, and runs hands-on bootcamps to help new builders succeed.",
      points: [
        "Supporting developer relations, open-source work, and tech advocacy.",
        "Organizing tech conferences, hackathons, and hands-on coding bootcamps.",
        "Writing clear guides and articles to help developers learn faster.",
      ],
    },
    {
      id: "product-consulting",
      num: "04",
      title: "Product & IT Consulting",
      icon: <Briefcase className="w-6 h-6 text-accent" />,
      tagline: "PRODUCT PLANS, SYSTEM REVIEWS & TECH ADVICE",
      description:
        "Turning business ideas into clear product plans and reliable software. Nestor advises startups, student groups, and growing businesses on how to build and scale their tech.",
      points: [
        "Guiding products from early user research all the way to launch.",
        "Providing practical IT advice, system reviews, and cloud setup guidance.",
        "Making sure every tech decision directly supports business goals.",
      ],
    },
    {
      id: "volunteering-impact",
      num: "05",
      title: "Volunteering & Impact",
      icon: <HeartHandshake className="w-6 h-6 text-accent" />,
      tagline: "INCLUSIVE GROWTH, MENTORSHIP & GIVING BACK",
      description:
        "At the heart of everything is a commitment to volunteering and helping people. Nestor mentors new developers and runs outreach programs so more people can succeed in tech.",
      points: [
        "Mentoring student developers and helping bridge learning gaps across South-East Nigeria.",
        "Running volunteer outreach, digital safety workshops, and community training.",
        "Helping build an open, supportive tech community where anyone can thrive.",
      ],
    },
  ]

  return (
    <>
      <JsonLd id="schema-org-profile" data={buildProfilePageJsonLd()} />
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <main className="min-h-screen bg-background pt-0 overflow-x-hidden">
        
        {/* 1. About Hero Section */}
        <section className="relative w-full h-screen min-h-screen h-[100dvh] min-h-[100dvh] flex flex-col justify-end overflow-hidden bg-slate-950">
          <Image
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/about-ItCmRGacGKzMpQbnPfGLfUfLEwWn3i.jpg"
            alt="Nestor Anyanwu, Tech Advocate, AI Generalist and Software Engineer, speaking at a technology event"
            fill
            sizes="100vw"
            priority
            fetchPriority="high"
            className="object-cover object-[50%_20%] sm:object-[75%_20%] md:object-center"
          />
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent sm:from-black/85 sm:via-black/35 sm:to-transparent" />
          
          {/* Content in Lower Third with Center-Left Alignment */}
          <div className="relative z-10 w-full site-container pb-8 sm:pb-14 md:pb-20 lg:pb-24">
            <div className="max-w-3xl text-left">
              <h1 className="font-sans text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold text-white mb-0 leading-[1.1] tracking-tight [text-shadow:_0_2px_12px_rgba(0,0,0,0.85)]">
                Nestor Anyanwu
              </h1>
            </div>
          </div>
        </section>

        {/* 2. Core Philosophy Quote */}
        <section className="py-16 site-container">
          <ScrollReveal className="bg-card border border-border p-8 md:p-12 rounded-2xl shadow-sm dark:shadow-lg relative overflow-hidden">
            <div className="max-w-4xl space-y-6">
              <span className="text-accent text-4xl font-sans font-bold">“</span>
              <blockquote className="text-lg md:text-2xl font-semibold text-foreground/90 italic leading-relaxed font-heading">
                Technology, AI, and good design should make life better for people. My goal is to build useful software while helping create an open, supportive tech community where anyone can learn and succeed.
              </blockquote>
              <div className="flex items-center gap-3">
                <span className="h-0.5 w-8 bg-accent"></span>
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">
                  Nestor Anyanwu | Mission & Vision Statement
                </span>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* 3. Five Pillars Detailed Grid */}
        <section className="py-20 bg-background border-y border-border">
          <div className="site-container">
            <ScrollReveal className="text-center max-w-3xl mx-auto mb-20 space-y-3">
              <p className="text-accent text-xs font-bold tracking-widest uppercase font-mono">
                AREAS OF IMPACT
              </p>
              <h2 className="text-3xl md:text-5xl font-extrabold text-foreground tracking-tight font-heading uppercase">
                Pillars of Leadership & Service
              </h2>
              <p className="text-sm md:text-base text-muted-foreground font-light">
                A narrative walkthrough of Nestor&apos;s core disciplines, community footprint, and dedication to impact.
              </p>
            </ScrollReveal>

            {/* Alternating layout list */}
            <div className="space-y-24">
              {pillars.map((p, index) => {
                const isEven = index % 2 === 0
                return (
                  <ScrollReveal
                    key={p.id}
                    variant="fade-up"
                    className={`grid grid-cols-1 lg:grid-cols-12 gap-12 items-center ${
                      isEven ? "" : "lg:flex-row-reverse"
                    }`}
                  >
                    {/* Visual Number Card */}
                    <div
                      className={`lg:col-span-5 flex flex-col justify-center ${
                        isEven ? "lg:order-1" : "lg:order-2"
                      }`}
                    >
                      <div className="relative bg-card border border-border p-8 rounded-2xl shadow-sm dark:shadow-lg overflow-hidden flex flex-col justify-between aspect-video lg:aspect-square max-w-md mx-auto w-full">
                        <div className="absolute -top-10 -right-6 text-[150px] font-black text-foreground/5 select-none leading-none font-heading">
                          {p.num}
                        </div>
                        <div className="p-3 bg-secondary rounded-2xl border border-border w-fit mb-6">
                          {p.icon}
                        </div>
                        <div className="space-y-2 z-10">
                          <h4 className="text-accent text-xs font-bold tracking-widest uppercase font-mono">
                            PILLAR {p.num}
                          </h4>
                          <h3 className="text-2xl font-extrabold text-foreground font-heading">
                            {p.title}
                          </h3>
                        </div>
                      </div>
                    </div>

                    {/* Description & Points Column */}
                    <div
                      className={`lg:col-span-7 space-y-6 ${
                        isEven ? "lg:order-2" : "lg:order-1"
                      }`}
                    >
                      <span className="text-accent text-xs font-bold tracking-wider uppercase block">
                        {p.tagline}
                      </span>
                      <p className="text-base md:text-lg text-foreground/80 leading-relaxed font-medium">
                        {p.description}
                      </p>
                      <div className="space-y-3 pt-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Key Initiatives & Competencies
                        </h4>
                        <ul className="space-y-3">
                          {p.points.map((pt, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm font-medium text-foreground/75">
                              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-accent shrink-0"></span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </ScrollReveal>
                )
              })}
            </div>
          </div>
        </section>

        {/* 4. Service & Future Commitment */}
        <section className="py-20 site-container space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <ScrollReveal className="space-y-6">
              <h3 className="text-2xl md:text-4xl font-extrabold text-foreground tracking-tight font-heading">
                A Commitment to Voluntary Service & Inclusive Impact
              </h3>
              <p className="text-sm md:text-base text-foreground/80 leading-relaxed font-medium">
                Nestor actively volunteers in programs that promote tech education, mentorship, and community growth—helping connect learning resources with aspiring developers across Nigeria.
              </p>
              <p className="text-sm md:text-base text-foreground/80 leading-relaxed font-medium">
                Through active involvement in student groups, developer chapters, and networks like GOTNI (Guardians of the Nation International), IEEE, and NACOS, he helps create clear paths for young tech talent to grow.
              </p>
            </ScrollReveal>
            <ImageReveal className="relative aspect-video rounded-2xl overflow-hidden shadow-lg border border-border">
              <Image
                src="https://res.cloudinary.com/z3wgqisj/image/upload/v1787837125/nestor/gallery/futo-1.jpg"
                alt="Nestor Anyanwu volunteering"
                fill
                className="object-cover"
              />
            </ImageReveal>
          </div>
        </section>

        {/* 5. About Page Tailored CTA */}
        <PortfolioCTA
          title="Let's Create Meaningful Impact Together"
          description="Whether you are interested in technical advisory, speaking engagements, or building inclusive tech communities, I'd love to connect."
          buttonText="Start A Conversation"
          buttonHref="/contact"
        />

      </main>
      <Footer />
    </>
  )
}
