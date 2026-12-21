import Image from "next/image";
import { writingGroups } from "@/lib/content/writing";
import { resolveAssetSrc } from "@/lib/utils/paths";
import { AnimateIcon } from "@/components/animate-ui/icons/icon";
import { Icon, Section, SectionHeader } from "@/components/ui";
import { Reveal, stagger } from "@/components/Reveal";
import styles from "./WritingSection.module.scss";

export function WritingSection() {
  return (
    <Section>
      <SectionHeader title="Technical guides I wrote for Adservice partners" />

      <div className={styles.groups}>
        {writingGroups.map((group) => (
          <Reveal key={group.title}>
            <h3 className={`${styles.groupTitle} reveal-item`}>{group.title}</h3>
            <ul className={styles.items}>
              {group.posts.map((post, index) => (
                <li key={post.url} className="reveal-item" style={stagger(index + 1)}>
                  <AnimateIcon animateOnHover asChild>
                    <a href={resolveAssetSrc(post.url)} className={styles.link}>
                      <span className={styles.mark} aria-hidden="true">
                        {"logo" in post.mark ? (
                          <Image src={resolveAssetSrc(post.mark.logo)} alt="" width={32} height={32} />
                        ) : (
                          post.mark.text
                        )}
                      </span>
                      <span className={styles.copy}>
                        <span className={styles.itemTitle} lang={group.lang}>
                          {post.title}
                        </span>
                        <span className={styles.summary}>{post.summary}</span>
                      </span>
                      <span className={styles.arrow} aria-hidden="true">
                        <Icon name="arrow-right" size={16} />
                      </span>
                    </a>
                  </AnimateIcon>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
