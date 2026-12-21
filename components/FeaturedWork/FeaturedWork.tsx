"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimateIcon } from "@/components/animate-ui/icons/icon";
import { ActionLink, Icon, Section, SectionHeader } from "@/components/ui";
import { Reveal, stagger } from "@/components/Reveal";
import { resolveAssetSrc } from "@/lib/utils/paths";
import styles from "./FeaturedWork.module.scss";

export interface FeaturedWorkItem {
  slug: string;
  title: string;
  role: string;
  outcome?: string;
  tags: string[];
  coverImage?: string;
  coverLoop?: string;
  date: string;
  hasCaseStudy: boolean;
  comingSoon: boolean;
  liveDemo: boolean;
}

/** Silent product loop: plays while its card is hovered or focused, or while it fills a touch screen. */
function CoverLoop({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    const card = video?.closest("a");
    if (!video || !card || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const abort = new AbortController();
    const { signal } = abort;
    const play = () => void video.play().catch(() => {}); // refused (e.g. low power mode): the poster stays
    const pause = () => video.pause();

    if (matchMedia("(hover: hover)").matches) {
      card.addEventListener("pointerenter", play, { signal });
      card.addEventListener("pointerleave", pause, { signal });
      card.addEventListener("focus", play, { signal });
      card.addEventListener("blur", pause, { signal });
    } else {
      const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause()), { threshold: 0.75 });
      observer.observe(video);
      signal.addEventListener("abort", () => observer.disconnect());
    }
    return () => abort.abort();
  }, []);

  return (
    <video
      ref={ref}
      className={styles.loop}
      src={resolveAssetSrc(src)}
      poster={resolveAssetSrc(src.replace(/\.mp4$/, ".jpg"))}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}

function FeaturedCard({ project, index }: { project: FeaturedWorkItem; index: number }) {
  const isAvailable = project.hasCaseStudy && !project.comingSoon;

  const body = (
    <>
      <div className={`${styles.cover} reveal-item`} style={stagger(index)}>
        {project.coverLoop ? (
          <CoverLoop src={project.coverLoop} />
        ) : (
          project.coverImage && (
            <Image src={resolveAssetSrc(project.coverImage)} alt="" fill className={styles.loop} sizes="(max-width: 700px) 100vw, 380px" />
          )
        )}
      </div>
      <h3 className={styles.cardTitle}>{project.title}</h3>
      <p className={styles.cardTags}>{project.tags.join(", ")}</p>
      <p className={styles.cardFooter}>
        <span className={styles.cta}>
          {isAvailable ? "Read case study" : "Case study in progress"}
          {isAvailable && <Icon name="arrow-right" size={16} />}
        </span>
        {project.liveDemo && isAvailable && (
          <span className={styles.cardLive}>
            <span className={styles.liveDot} aria-hidden="true" />
            Live demo
          </span>
        )}
      </p>
    </>
  );

  return (
    <Reveal as="li">
      {isAvailable ? (
        <AnimateIcon animateOnHover asChild>
          <Link href={`/projects/${project.slug}/`} className={styles.card}>
            {body}
          </Link>
        </AnimateIcon>
      ) : (
        <div className={styles.card}>{body}</div>
      )}
    </Reveal>
  );
}

/** The three upright cards on their own, for pages that bring their own header. */
export function FeaturedCards({ projects }: { projects: FeaturedWorkItem[] }) {
  return (
    <ul className={styles.cards}>
      {projects.map((project, index) => (
        <FeaturedCard key={project.slug} project={project} index={index} />
      ))}
    </ul>
  );
}

export function FeaturedWork({ projects }: { projects: FeaturedWorkItem[] }) {
  return (
    <Section variant="subtle" className={styles.featured}>
      <SectionHeader
        title="Featured projects"
        variant="split"
        action={<ActionLink href="/projects/" icon="folder">View all projects</ActionLink>}
      />
      <FeaturedCards projects={projects} />
    </Section>
  );
}
