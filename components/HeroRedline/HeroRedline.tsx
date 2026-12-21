"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./HeroRedline.module.scss";

const NOISE = "<>/{}[]=+*#01";

/**
 * The word breaks up into code, then resolves letter by letter. `reveal` holds on "AI" in between;
 * replays skip it, because "+ AI" is already beside the word by then.
 * Drawn from a data attribute, so the real text stays put for screen readers and canvas editing.
 */
function glitch(el: HTMLElement, reveal = false) {
  if (el.dataset.glitch !== undefined) return;
  const word = el.textContent ?? "";
  const noise = (n: number) => Array.from({ length: Math.max(0, n) }, () => NOISE[Math.floor(Math.random() * NOISE.length)]).join("");
  const n = word.length;
  const frames = [
    ...[0.7, 0.4, 0.1].map((keep) => word.slice(0, Math.round(n * keep)) + noise(n - Math.round(n * keep))),
    ...(reveal ? ["AI" + noise(n - 4), "AI" + noise(2), "AI", "AI", "AI", "AI", "AI", "AI"] : [noise(n)]),
    ...Array.from({ length: n }, (_, i) => word.slice(0, i) + noise(reveal ? Math.min(3, n - i) : n - i)),
  ];
  let i = 0;
  const step = () => {
    if (i === frames.length) {
      window.clearInterval(timer);
      delete el.dataset.glitch;
    } else el.dataset.glitch = frames[i++];
  };
  const timer = window.setInterval(step, 55);
  step();
}

/**
 * Hero as a corner of a Figma canvas: the headline is a text layer, `stage` sits beside it.
 * On load, guides and redlines read the headline's real size, then clear, and the key word
 * is selected for a beat and glitches into "AI", which leaves "+ AI" in the headline. Hover, click and edit come from the page's CanvasLayer.
 */
export function HeroRedline({ words, stage, children }: { words: string[]; stage: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState<{ size: number; width: number } | null>(null);

  useEffect(() => {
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
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let release = 0;
    let start = 0;
    const replay = () => key && glitch(key);
    const demo = () => {
      select();
      release = window.setTimeout(() => select(true), 1300);
      if (reduced) return;
      // Counted from the word landing (1370ms), so it stays in step with the stylesheet: "+ AI" rises
      // at 2150ms and HeroStack opens at 2700ms, when this side is done.
      start = window.setTimeout(() => {
        if (key) glitch(key, true);
        key?.addEventListener("pointerenter", replay);
      }, 180);
    };
    if (reduced) demo();
    else key?.addEventListener("animationend", demo, { once: true });

    return () => {
      window.removeEventListener("resize", read);
      key?.removeEventListener("animationend", demo);
      key?.removeEventListener("pointerenter", replay);
      window.clearTimeout(release);
      window.clearTimeout(start);
    };
  }, []);

  const layer = (word: string, i: number) => (
    <span className={styles.mask}>
      <span
        data-layer
        {...(word.startsWith("*") ? { "data-key": "" } : {})}
        className={`${styles.word} ${word.startsWith("+") ? styles.late : ""}`}
        style={{ "--i": i } as CSSProperties}
      >
        {word.replace(/^\*/, "")}
      </span>
    </span>
  );

  return (
    <section className={styles.hero}>
      <div ref={root} className={styles.inner}>
        <div className={styles.text}>
          <span className={`${styles.guide} ${styles.guideTop}`} aria-hidden="true" />
          <span className={`${styles.guide} ${styles.guideBase}`} aria-hidden="true" />
          <span className={`${styles.guide} ${styles.guideLeft}`} aria-hidden="true" />

          <h1 className={styles.title}>
            {words.map((word, i) =>
              word.startsWith("+") ? null : (
                <Fragment key={i}>
                  {words[i + 1]?.startsWith("+") ? (
                    <span className={styles.together}>
                      {layer(word, i)} {layer(words[i + 1], i + 1)}
                    </span>
                  ) : (
                    layer(word, i)
                  )}{" "}
                </Fragment>
              ),
            )}
          </h1>

          {dims && (
            <span aria-hidden="true">
              <span className={`${styles.pill} ${styles.pillSize}`}>{dims.size}</span>
              <span className={`${styles.pill} ${styles.pillWidth}`}>{dims.width}</span>
            </span>
          )}
        </div>

        <div className={styles.meta}>{children}</div>

        <div className={styles.canvas}>{stage}</div>
      </div>
    </section>
  );
}
