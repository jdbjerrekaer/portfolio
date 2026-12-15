"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./HeroRedline.module.scss";

export type HeroFrame = { name: string; href: string; src: string; alt: string; w: number; h: number };

/**
 * Hero as a corner of a Figma canvas: the headline is a text layer, real work sits under it as
 * frames. On load, guides and redlines read the headline's real size, then clear, and the key word
 * is selected for a beat. Hover, click and edit come from the page's CanvasLayer.
 * 
 * Version A (default): Enhanced stacking with depth, floating animation, and layered shadows
 * Version B (?version=b): Interactive lift on hover, expanded parallax, click feedback
 */
export function HeroRedline({ words, frames, children }: { words: string[]; frames: HeroFrame[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState<{ size: number; width: number } | null>(null);
  const [version, setVersion] = useState<"a" | "b">("a");

  useEffect(() => {
    // Check for version query param
    const params = new URLSearchParams(window.location.search);
    const v = params.get("version");
    if (v === "b") setVersion("b");

    const el = root.current;
    const h1 = el?.querySelector("h1");
    if (!el || !h1) return;
    const read = () => {
      const right = Math.max(...[...h1.querySelectorAll("[data-layer]")].map((w) => w.getBoundingClientRect().right));
      setDims({ size: Math.round(parseFloat(getComputedStyle(h1).fontSize)), width: Math.round(right - h1.getBoundingClientRect().left) });
    };
    document.fonts.ready.then(read);
    window.addEventListener("resize", read);

    const key = h1.querySelector<HTMLElement>("[data-key]");
    const select = (release = false) => key && window.dispatchEvent(new CustomEvent("canvas:select", { detail: { el: key, release } }));
    let release = 0;
    const demo = () => {
      select();
      release = window.setTimeout(() => select(true), 1800);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) demo();
    else key?.addEventListener("animationend", demo, { once: true });

    // Frames drift a few px against the cursor.
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--mx", ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty("--my", ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove);

    return () => {
      window.removeEventListener("resize", read);
      window.removeEventListener("pointermove", onMove);
      key?.removeEventListener("animationend", demo);
      window.clearTimeout(release);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className={styles.hero} data-version={version}>
      <div ref={root} className={styles.inner}>
        <div className={styles.text}>
          <span className={`${styles.guide} ${styles.guideTop}`} aria-hidden="true" />
          <span className={`${styles.guide} ${styles.guideBase}`} aria-hidden="true" />
          <span className={`${styles.guide} ${styles.guideLeft}`} aria-hidden="true" />

          <h1 className={styles.title}>
            {words.map((word, i) => (
              <Fragment key={i}>
                <span className={styles.mask}>
                  <span
                    data-layer
                    {...(word.startsWith("*") ? { "data-key": "" } : {})}
                    className={styles.word}
                    style={{ "--i": i } as CSSProperties}
                  >
                    {word.replace(/^\*/, "")}
                  </span>
                </span>{" "}
              </Fragment>
            ))}
          </h1>

          {dims && (
            <span aria-hidden="true">
              <span className={`${styles.pill} ${styles.pillSize}`}>{dims.size}</span>
              <span className={`${styles.pill} ${styles.pillWidth}`}>{dims.width}</span>
            </span>
          )}
        </div>

        <div className={styles.meta}>{children}</div>

        <div className={styles.canvas}>
          {frames.map((f, i) => (
            <a 
              key={f.href} 
              href={f.href} 
              className={styles.frameItem} 
              style={{ "--i": i } as CSSProperties} 
              data-layer 
              data-name={f.name}
            >
              <span className={styles.frameName} aria-hidden="true">{f.name}</span>
              <div className={styles.frameWrapper}>
                <img src={f.src} alt={f.alt} width={f.w} height={f.h} loading="lazy" decoding="async" draggable={false} />
                <div className={styles.frameShadow} aria-hidden="true" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}