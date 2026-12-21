import { Fragment, type CSSProperties } from "react";
import type { Metadata } from "next";
import { AvailabilityCTA } from "@/components/AvailabilityCTA";
import { PlayfulProfile } from "@/components/PlayfulProfile/PlayfulProfile";
import { Testimonials } from "@/components/Testimonials";
import { Reveal, stagger } from "@/components/Reveal";
import { Section, SectionHeader } from "@/components/ui";
import { approach, skills } from "./aboutData";
import { Columns } from "./Columns";
import { KarateClips } from "./KarateClips";
import { PrintStrip } from "./PrintStrip";
import { RolesCards } from "./RolesCards";
import { resolveAssetSrc } from "@/lib/utils/paths";
import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn more about Jonatan Bjerrekær: Product Design Engineer bridging product strategy, UX, design systems, and engineering feasibility.",
};

const STATEMENT = "I turn messy B2B workflows into clear product experiences.";

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <Section variant="hero" className={styles.hero}>
        <Reveal className={styles.heroContent}>
          <div className={styles.heroText}>
            <h1 className={styles.statement}>
              {STATEMENT.split(" ").map((word, index) => (
                <Fragment key={index}>
                  <span className={styles.word} style={{ "--w": index } as CSSProperties}>{word}</span>{" "}
                </Fragment>
              ))}
            </h1>
            <p className={`${styles.intro} reveal-item`} style={stagger(4)}>
              Hi, I&apos;m Jonatan Bjerrekær, a Product Design Engineer. I work across product strategy, UX, design
              systems and front-end code, and I stay with a feature until it works in production.
            </p>
          </div>
          <div className={`${styles.heroImage} reveal-item`} style={stagger(2)}>
            <PlayfulProfile
              src={resolveAssetSrc("/images/about-profile.jpg")}
              alt="Jonatan Bjerrekær"
              width={400}
              height={400}
              className={styles.profileImage}
              priority
            />
          </div>
        </Reveal>
      </Section>

      <Section className={styles.experience}>
        <RolesCards />
      </Section>

      <Testimonials />

      <Section className={styles.contentSection}>
        <SectionHeader title="How I work" />
        <Columns items={approach} />
        <div className={styles.skills}>
          <SectionHeader title="Skills" />
          <Columns items={skills} />
        </div>
      </Section>

      <Section variant="subtle" className={styles.contentSection}>
        <SectionHeader title="Outside work" />
        <KarateClips />
        <PrintStrip />
      </Section>

      <AvailabilityCTA />
    </div>
  );
}
