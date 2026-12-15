"use client";

import { Fragment, useEffect, useRef } from "react";
import styles from "./WeightWave.module.scss";

const BASE = 500;
const PEAK = 700;
const EASE = 0.14; // per-frame approach to the target weight

/**
 * Letters thicken near the pointer. Each letter's extra advance at PEAK is measured once and
 * paid back with a negative margin, so lines never re-wrap while the weight moves.
 */
export function WeightWave({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = [...root.querySelectorAll<HTMLSpanElement>("[data-letter]")];
    const weight = letters.map(() => BASE);
    let extra: number[] = [];
    let pointer: { x: number; y: number; strength: number } | null = null;
    let frame = 0;
    let sweep = 0;
    let cancelled = false;

    const measure = () => {
      extra = letters.map((el) => {
        el.style.fontWeight = String(PEAK);
        const wide = el.getBoundingClientRect().width;
        el.style.fontWeight = String(BASE);
        return wide - el.getBoundingClientRect().width;
      });
    };

    const tick = () => {
      const radius = parseFloat(getComputedStyle(root).fontSize) * 1.1;
      let moving = false;
      letters.forEach((el, i) => {
        let target = BASE;
        if (pointer) {
          const r = el.getBoundingClientRect();
          const dx = r.left + r.width / 2 - pointer.x;
          const dy = (r.top + r.height / 2 - pointer.y) * 1.8; // flatter falloff across lines
          target += (PEAK - BASE) * pointer.strength * Math.exp(-(dx * dx + dy * dy) / (radius * radius));
        }
        const next = weight[i] + (target - weight[i]) * EASE;
        if (Math.abs(next - target) > 0.5) moving = true;
        weight[i] = next;
        const t = (next - BASE) / (PEAK - BASE);
        el.style.fontWeight = next.toFixed(0);
        el.style.marginRight = `${(-(extra[i] ?? 0) * t).toFixed(2)}px`;
        // Heavier letters warm toward the accent; t=0 drops back to the inherited colour.
        el.style.color = t > 0.01 ? `color-mix(in oklab, var(--color-accent) ${(t * 100).toFixed(0)}%, currentColor)` : "";
      });
      frame = moving || pointer ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { frame ||= requestAnimationFrame(tick); };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(sweep);
      pointer = { x: e.clientX, y: e.clientY, strength: 1 };
      start();
    };
    const onLeave = () => { pointer = null; start(); };

    // One left-to-right pass the first time the headline is in view, so touch users see it too.
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const box = root.getBoundingClientRect();
      const t0 = performance.now();
      const run = (now: number) => {
        const p = Math.min(1, (now - t0) / 1800);
        const e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
        const b = root.getBoundingClientRect();
        pointer = { x: b.left - 100 + (box.width + 200) * e, y: b.top + b.height * (0.2 + 0.6 * e), strength: 1 };
        start();
        if (p < 1) sweep = requestAnimationFrame(run);
        else { pointer = null; start(); }
      };
      sweep = requestAnimationFrame(run);
    }, { threshold: 0.8 });

    document.fonts.ready.then(() => {
      if (cancelled) return;
      measure();
      io.observe(root);
      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
    });

    return () => {
      cancelled = true;
      io.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(sweep);
    };
  }, []);

  return (
    <span ref={ref} className={styles.wave}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, w) => (
          <Fragment key={w}>
            <span className={styles.word}>
              {[...word].map((char, c) => (
                <span key={c} data-letter>{char}</span>
              ))}
            </span>{" "}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
