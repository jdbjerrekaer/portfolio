import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAllProjects, hasCaseStudy, type Project } from "@/lib/content/projects";
import { getFeaturedProjectsList } from "@/lib/content/featuredProjects";
import { DesignCarousel } from "@/components/DesignCarousel";
import { LogoMarquee } from "@/components/LogoMarquee";
import { FeaturedCards } from "@/components/FeaturedWork";
import { Reveal, stagger } from "@/components/Reveal";
import { designCarouselItems } from "@/lib/content/designCarouselItems";
import { clientLogos } from "@/lib/content/clientLogos";
import { Section } from "@/components/ui";
import { resolveAssetSrc } from "@/lib/utils/paths";
import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: "Projects",
  description: "A collection of my design engineering and UX projects.",
};

const GROUPS = [
  {
    key: "product",
    title: "Product and client work",
  },
  {
    key: "ai",
    title: "Personal AI agents",
  },
  {
    key: "earlier",
    title: "University projects",
  },
] as const;

function IndexItem({ project, index }: { project: Project; index: number }) {
  return (
    <li className="reveal-item" style={stagger((index % 3) + 1)}>
      <Link href={`/projects/${project.slug}/`} className={styles.link}>
        <div className={styles.thumb}>
          {project.coverImage && (
            <Image src={resolveAssetSrc(project.coverImage)} alt="" fill sizes="(max-width: 640px) 112px, 380px" className={styles.thumbImage} />
          )}
        </div>
        <div className={styles.itemText}>
          <h3 className={styles.itemTitle}>{project.title}</h3>
          <span className={styles.itemMeta}>
            {project.tags.slice(0, 2).join(", ")}
            {project.liveDemo && <span className={styles.live}>Live demo</span>}
          </span>
        </div>
      </Link>
    </li>
  );
}

export default async function ProjectsPage() {
  const projects = await getAllProjects();
  // Same three as the homepage, so the two pages always agree on where to start.
  const startSlugs = (await getFeaturedProjectsList()).slice(0, 3).map((p) => p.slug);
  const start = startSlugs
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p): p is Project => Boolean(p))
    .map((p) => ({ ...p, hasCaseStudy: hasCaseStudy(p) }));
  const rest = projects.filter((p) => !startSlugs.includes(p.slug));

  return (
    <div className={styles.page}>
      <Section className={styles.start}>
        <Reveal className={styles.hero}>
          <h1 className={`${styles.heroTitle} reveal-item`}>
            Projects <span className={styles.count}>{projects.length}</span>
          </h1>
          <p className={`${styles.intro} reveal-item`} style={stagger(1)}>
            Design engineering and UX work: Figma plugins and design systems at Adtraction, mobile apps,
            client redesigns and the AI agents I run for myself.
          </p>
        </Reveal>
        <h2 className={styles.groupTitle}>Start here</h2>
        <FeaturedCards projects={start} />
      </Section>

      <Section className={styles.index} innerClassName={styles.groups}>
        {GROUPS.map((group) => {
          const items = rest.filter((p) => p.section === group.key);
          if (items.length === 0) return null;
          return (
            <Reveal key={group.key} className={styles[group.key]}>
              <h2 id={`group-${group.key}`} className={`${styles.groupTitle} reveal-item`}>
                {group.title} <span className={styles.count}>{items.length}</span>
              </h2>
              <ul className={styles.items} aria-labelledby={`group-${group.key}`}>
                {items.map((project, index) => (
                  <IndexItem key={project.slug} project={project} index={index} />
                ))}
              </ul>
            </Reveal>
          );
        })}
      </Section>

      <section aria-label="Visual highlights from selected projects">
        <DesignCarousel items={designCarouselItems} />
      </section>

      <LogoMarquee
        logos={clientLogos}
        title="Clients and collaborators"
      />
    </div>
  );
}
