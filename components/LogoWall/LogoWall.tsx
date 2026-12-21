"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { clientLogos, sectors } from "@/lib/content/clientLogos";
import { PickList } from "@/components/PickList";
import { Section } from "@/components/ui";
import styles from "./LogoWall.module.scss";

const options = [`All ${clientLogos.length}`, ...sectors];

/** Every client logo at once; picking an industry fades the others back. */
export function LogoWall({ title }: { title: string }) {
  const [active, setActive] = useState(0);

  return (
    <Section className={styles.section}>
      <PickList title={title} options={options} active={active} onPick={setActive}>
        <ul className={styles.wall}>
          {clientLogos.map((logo) => {
            const faded = active > 0 && logo.sector !== options[active];
            return (
              <li key={logo.name} className={styles.cell} data-faded={faded} aria-hidden={faded || undefined}>
                <Image
                  src={logo.src}
                  alt={logo.name}
                  width={logo.width}
                  height={logo.height}
                  className={styles.logo}
                  // Equal area, not equal width: a wide wordmark and a square badge then weigh the same.
                  style={{ "--shape": Math.sqrt(logo.width / logo.height).toFixed(2) } as CSSProperties}
                  loading="lazy"
                  unoptimized
                />
              </li>
            );
          })}
        </ul>
      </PickList>
    </Section>
  );
}
