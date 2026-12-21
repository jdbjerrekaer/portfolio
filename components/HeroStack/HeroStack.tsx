"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { animate } from "motion/react";
import { Check, Lightbulb, MousePointer2, Sparkles, SquareRoundCorner, Undo2 } from "lucide-react";
import { withBasePath } from "@/lib/utils/paths";
import styles from "./HeroStack.module.scss";

// Demo scale on a 4-point grid (the site's own radii live in styles/globals.scss).
const TOKENS = [
  { name: "radius-sm", px: 4 },
  { name: "radius-md", px: 8 },
  { name: "radius-lg", px: 12 },
  { name: "radius-xl", px: 16 },
];
const MAX = 24;
const OFF_TOKEN = 22;

// YADL's logo colours.
const SPARKS = ["#e3684a", "#66bf60", "#3b3561", "#e3684a", "#66bf60", "#3b3561", "#e3684a", "#66bf60"];

const nearestTo = (px: number) => TOKENS.reduce((a, b) => (Math.abs(b.px - px) < Math.abs(a.px - px) ? b : a));

/**
 * One card shown as design, tokens and code, with YADL's issue card linting its radius: a raw value is
 * flagged with a smart suggestion, Apply binds the token, Undo brings the raw value back.
 * Once the stack has opened, a named Figma cursor presses Apply once, so the fix has a visible cause. Any input cancels
 * it, and with reduced motion the issue simply waits for the visitor.
 */
export function HeroStack() {
  const [radius, setRadius] = useState(OFF_TOKEN);
  const [undo, setUndo] = useState<number | null>(null); // the raw value Apply replaced
  const [glide, setGlide] = useState<number | null>(null); // what is drawn while the value travels
  const [cursor, setCursor] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const watch = useRef<IntersectionObserver>(undefined);
  const travel = useRef<{ stop: () => void }>(undefined);
  const timers = useRef<number[]>([]);
  const touched = useRef(false);

  const token = TOKENS.find((t) => t.px === radius);
  const suggestion = nearestTo(radius);
  const drawn = glide ?? radius;

  // Apply and Undo: the button gives under the press and the value travels to where it lands.
  const press = (from: number, to: number, undoTo: number | null) => {
    setUndo(undoTo);
    setRadius(to);
    travel.current?.stop();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    stage.current?.querySelectorAll("[data-press]").forEach((button) =>
      button.animate(
        { transform: ["scale(1)", "scale(0.86)", "scale(1.08)", "scale(0.98)", "scale(1)"], offset: [0, 0.22, 0.55, 0.78, 1] },
        { duration: 520, easing: "ease-out" },
      ),
    );
    setGlide(from);
    travel.current = animate(from, to, { type: "spring", duration: 0.6, bounce: 0.25, onUpdate: setGlide, onComplete: () => setGlide(null) });
  };
  const apply = (from: number) => press(from, nearestTo(from).px, from);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      watch.current?.disconnect();
      travel.current?.stop();
    },
    [],
  );

  // Runs when the planes have opened, which is after the headline: one thing moves at a time.
  const playDemo = () => {
    watch.current?.disconnect();
    if (touched.current) return;
    setCursor(true);
    timers.current = [
      // The click lands at 80% of the 1600ms cursor animation.
      window.setTimeout(() => apply(OFF_TOKEN), 1280),
      window.setTimeout(() => setCursor(false), 2400),
    ];
  };

  // On a short screen the card can be below the fold or under the tab bar; the demo waits for it.
  const playWhenSeen = () => {
    watch.current = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && playDemo(), {
      threshold: 0.8,
      rootMargin: "0px 0px -80px 0px",
    });
    stage.current?.querySelectorAll("[data-press]").forEach((button) => watch.current?.observe(button));
  };

  const stopDemo = () => {
    touched.current = true;
    timers.current.forEach(clearTimeout);
    setCursor(false);
  };
  const change = (px: number) => {
    travel.current?.stop();
    setGlide(null);
    setUndo(null);
    setRadius(px);
  };

  // Drawn twice: on the tilted Design plane, and flat below the stack on phones. CSS shows one.
  const controls = (
    <>
      <input
        className={styles.slider}
        type="range"
        min={0}
        max={MAX}
        step={glide === null ? 1 : "any"}
        value={drawn}
        aria-label="Corner radius"
        aria-valuetext={`${radius} pixels, ${token ? token.name : "not a token"}`}
        onChange={(e) => change(Number(e.target.value))}
      />

      <div className={styles.issue}>
        <div className={styles.issueHead}>
          <SquareRoundCorner size={16} aria-hidden="true" />
          Border Radius <b>{Math.round(drawn)}px</b>
          <span className={styles.yadl}>
            <img src={withBasePath("/demos/yadl/yadl-icon.png")} alt="" width={16} height={16} />
            YADL
          </span>
        </div>
        <div className={styles.issueFix}>
          <span key={token ? "ok" : "raw"}>
            {token ? <Check size={16} aria-hidden="true" /> : <Lightbulb size={16} aria-hidden="true" />}
            {token ? `${undo === null ? "Uses" : "Applied"} ${token.name}` : `Use ${suggestion.name}`}
          </span>
          {/* One button for both, so keyboard focus survives the swap. */}
          {(!token || undo !== null) && (
            <button type="button" data-press data-undo={token ? "" : undefined} onClick={() => (undo === null ? apply(radius) : press(radius, undo, null))}>
              <span key={token ? "undo" : "apply"} className={styles.action}>
                {token ? "Undo" : "Apply"}
                {token ? <Undo2 size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
              </span>
              {undo !== null && (
                <span className={styles.sparks} aria-hidden="true">
                  {SPARKS.map((color, i) => (
                    <i key={i} style={{ "--a": `${i * 45 + 20}deg`, "--d": `${i % 2 ? 50 : 76}px`, background: color } as CSSProperties} />
                  ))}
                </span>
              )}
            </button>
          )}
        </div>
        {cursor && (
          <span className={styles.cursor} aria-hidden="true">
            <MousePointer2 size={24} />
            <span>Jonatan</span>
          </span>
        )}
      </div>
    </>
  );

  return (
    <div ref={stage} className={styles.stage} data-canvas-ignore data-ok={token ? "" : undefined} data-applied={undo !== null ? "" : undefined} onPointerDown={stopDemo} onKeyDown={stopDemo}>
      <div className={styles.stack} role="group" aria-label="One card as design, tokens and code">
        <div className={`${styles.plane} ${styles.code}`} style={{ "--level": 0 } as CSSProperties}>
          <span className={styles.label}>Code</span>
          <pre className={styles.pre}>
            {".card {\n  overflow: clip;\n"}
            <span key={token?.name ?? "raw"} className={styles.line}>
              {"  border-radius: "}
              <b>{token ? `var(--${token.name})` : `${radius}px`}</b>;
            </span>
            {"\n}"}
          </pre>
        </div>

        <div className={`${styles.plane} ${styles.tokens}`} style={{ "--level": 1 } as CSSProperties}>
          <span className={styles.label}>Tokens</span>
          <ul>
            {TOKENS.map((t) => (
              <li key={t.name}>
                <button type="button" aria-pressed={t === token} data-suggested={!token && t === suggestion ? "" : undefined} onClick={() => change(t.px)}>
                  <span>{t.px}</span>
                  {t.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${styles.plane} ${styles.design}`} style={{ "--level": 2 } as CSSProperties} onAnimationEnd={(e) => e.animationName.includes("spread-in") && playWhenSeen()}>
          <span className={styles.label}>Design</span>
          <div className={styles.selected}>
            <div className={styles.card} style={{ borderRadius: drawn }}>
              <img src={withBasePath("/projects/cramer-ai-assistant/cover.jpg")} alt="Cramer, Adtraction's AI assistant" width={2560} height={1440} fetchPriority="high" draggable={false} />
            </div>
            <i /><i /><i /><i />
          </div>

          <div className={styles.controls}>{controls}</div>
        </div>
      </div>
      <div className={styles.dock}>{controls}</div>
      <p className={styles.caption}>Pick a radius. <Link href="/projects/yadl/">YADL</Link>, my Figma plugin, checks it.</p>
    </div>
  );
}
