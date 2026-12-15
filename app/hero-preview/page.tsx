import Link from "next/link";
import { Icon, Tooltip } from "@/components/ui";
import { AnimatedLink } from "@/components/AnimatedLink";
import { HeroRedline } from "@/components/HeroRedline";
import styles from "../page.module.scss";

// Preview only: the new hero on its own route, so it can be compared with the live one at /.
export const metadata = { title: "Hero preview", robots: { index: false } };

const WORDS = "I design interfaces that *developers actually want to build.".split(" ");

export default function HeroPreview() {
  return (
    <div className={styles.page}>
      <HeroRedline words={WORDS}>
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
      <div style={{ height: "140vh" }} />
    </div>
  );
}
