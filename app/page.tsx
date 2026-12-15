import Link from "next/link";
import { Icon, Tooltip } from "@/components/ui";
import { AnimatedLink } from "@/components/AnimatedLink";
import { FeaturedWork } from "@/components/FeaturedWork";
import { DesignCarousel } from "@/components/DesignCarousel";
import { LogoMarquee } from "@/components/LogoMarquee";
import { getFeaturedProjectsList } from "@/lib/content/featuredProjects";
import { designCarouselItems } from "@/lib/content/designCarouselItems";
import { clientLogos } from "@/lib/content/clientLogos";
import { hasCaseStudy, getProjectBySlug } from "@/lib/content/projects";
import { AvailabilityCTA } from "@/components/AvailabilityCTA";
import { Testimonials } from "@/components/Testimonials";
import { WritingSection } from "@/components/WritingSection";
import { withBasePath } from "@/lib/utils/paths";
import { HeroRedline } from "@/components/HeroRedline";
import { CanvasLayer } from "@/components/CanvasLayer";
import styles from "./page.module.scss";

const HEADLINE = "I design interfaces that *developers actually want to build.".split(" ");

const HERO_FRAMES = [
  { name: "Design linter", href: withBasePath("/projects/yadl/"), src: withBasePath("/projects/yadl/ready-to-analyze.jpg"), alt: "YADL plugin, ready to analyze", w: 698, h: 1076 },
  { name: "Adtraction Brands", href: withBasePath("/projects/adtraction-brands/"), src: withBasePath("/projects/adtraction-brands/new-brands.jpg"), alt: "Adtraction brands platform", w: 2000, h: 1208 },
  { name: "Cramer", href: withBasePath("/projects/cramer-ai-assistant/"), src: withBasePath("/projects/cramer-ai-assistant/cover.jpg"), alt: "Cramer, Adtraction's AI assistant", w: 2560, h: 1440 },
];

export default async function HomePage() {
  // Get featured projects from actual project files
  const featuredProjects = (await getFeaturedProjectsList()).slice(0, 3);
  
  // Fetch actual project data for featured projects to check if they have case studies
  const featuredProjectsWithCaseStudy = await Promise.all(
    featuredProjects.map(async (project) => {
      const fullProject = await getProjectBySlug(project.slug);
      return {
        ...project,
        hasCaseStudy: fullProject ? hasCaseStudy(fullProject) : false,
        comingSoon: fullProject?.comingSoon || false,
        liveDemo: fullProject?.liveDemo || false,
      };
    })
  );

  return (
    <div className={styles.page}>
      <CanvasLayer>
      <HeroRedline words={HEADLINE} frames={HERO_FRAMES}>
          <p className={styles.heroSubtitle}>
            10+ years of{" "}
            <Tooltip
              inline
              placement="top"
              className="tooltip-glass tooltip-glass--solid"
              content="Bareknuckle full-contact karate. I've taught it since 2013, and the same discipline goes into my design work."
            >
              <Link href="/about/#karate" className={styles.fullContact}>full-contact</Link>
            </Tooltip>{" "}
            discipline applied to product design, bridging the gap between Figma and the codebase.
          </p>
          <AnimatedLink href="/projects/" className={styles.heroCta}>
            View projects
            <span className={styles.heroArrow} aria-hidden="true">
              <Icon name="arrow-right" size={18} />
            </span>
          </AnimatedLink>
      </HeroRedline>
      </CanvasLayer>

      {featuredProjectsWithCaseStudy.length > 0 && <FeaturedWork projects={featuredProjectsWithCaseStudy} />}

      {/* Design Carousel Section */}
      <section className={styles.carousel} aria-labelledby="visual-highlights-title">
        <h2 id="visual-highlights-title" className="sr-only">Visual highlights from selected projects</h2>
        <DesignCarousel items={designCarouselItems} />
      </section>

      {/* Writing Section */}
      <WritingSection />

      {/* Testimonials Section */}
      <Testimonials />

      <LogoMarquee
        logos={clientLogos}
        title="Who I’ve worked with"
      />

      {/* Availability CTA Section */}
      <AvailabilityCTA />
    </div>
  );
}
