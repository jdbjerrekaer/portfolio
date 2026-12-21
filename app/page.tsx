import Link from "next/link";
import { Button, Tooltip } from "@/components/ui";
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
import { HeroRedline } from "@/components/HeroRedline";
import { HeroStack } from "@/components/HeroStack";
import { CanvasLayer } from "@/components/CanvasLayer";
import styles from "./page.module.scss";

const HEADLINE = "I design interfaces that *developers +\u00a0AI actually want to build.".split(" ");

export default async function HomePage() {
  // Get featured projects from actual project files
  const featuredProjects = (await getFeaturedProjectsList()).slice(0, 3);
  
  // Fetch actual project data for featured projects to check if they have case studies
  const featuredProjectsWithCaseStudy = await Promise.all(
    featuredProjects.map(async (project) => {
      const fullProject = await getProjectBySlug(project.slug);
      return {
        ...project,
        coverLoop: fullProject?.coverLoop,
        hasCaseStudy: fullProject ? hasCaseStudy(fullProject) : false,
        comingSoon: fullProject?.comingSoon || false,
        liveDemo: fullProject?.liveDemo || false,
      };
    })
  );

  return (
    <div className={styles.page}>
      <CanvasLayer>
      <HeroRedline words={HEADLINE} stage={<HeroStack />}>
          <p className={styles.heroSubtitle}>
            I’m Jonatan, a product design engineer. AI rarely says no. I&nbsp;do, after 10+ years of{" "}
            <Tooltip
              inline
              placement="top"
              className="tooltip-glass tooltip-glass--solid"
              content="Bareknuckle full-contact karate. I've taught it since 2013, and the same discipline goes into my design work."
            >
              <Link href="/about/#karate" className={styles.fullContact}>full-contact karate</Link>
            </Tooltip>.
          </p>
          <Button href="/projects/" size="lg" icon="arrow-right">View projects</Button>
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
