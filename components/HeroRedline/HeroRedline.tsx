"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./HeroRedline.module.scss";

type Rect = { x: number; y: number; w: number; h: number };

/**
 * Editorial hero that behaves like a text layer on a Figma canvas. On load, guides and redlines
 * read the headline's real size, then clear. Hover outlines a word, click selects it, double-click
 * edits it in place; Escape or a click on empty space deselects.
 */
export function HeroRedline({ words, children }: { words: string[]; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<HTMLElement | null>(null);
  const [selected, setSelected] = useState<HTMLElement | null>(null);
  const [editing, setEditing] = useState(false);
  const [dims, setDims] = useState<{ size: number; width: number } | null>(null);
  const [, remeasure] = useState(0);
  const touched = useRef(false);

  const rectOf = (el: HTMLElement | null): Rect | null => {
    if (!el || !frame.current) return null;
    const o = frame.current.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
  };

  // Redline values and the load demo.
  useEffect(() => {
    const h1 = frame.current?.querySelector("h1");
    if (!h1) return;
    const read = () => {
      const all = [...h1.querySelectorAll<HTMLElement>("[data-word]")];
      const right = Math.max(...all.map((w) => w.getBoundingClientRect().right));
      setDims({ size: Math.round(parseFloat(getComputedStyle(h1).fontSize)), width: Math.round(right - h1.getBoundingClientRect().left) });
      remeasure((n) => n + 1);
    };
    document.fonts.ready.then(read);
    window.addEventListener("resize", read);

    const key = h1.querySelector<HTMLElement>("[data-key]");
    let release = 0;
    const demo = () => {
      if (!key || touched.current) return;
      setSelected(key);
      release = window.setTimeout(() => !touched.current && setSelected(null), 1800);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) demo();
    else key?.addEventListener("animationend", demo, { once: true });

    return () => {
      window.removeEventListener("resize", read);
      key?.removeEventListener("animationend", demo);
      window.clearTimeout(release);
    };
  }, []);

  // Escape leaves edit mode first, then clears the selection, like Figma.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !selected) return;
      if (editing) stopEditing();
      else setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const wordAt = (target: EventTarget) => (target as HTMLElement).closest<HTMLElement>("[data-word]");

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") setHover(wordAt(e.target));
  };

  const onClick = (e: React.MouseEvent) => {
    touched.current = true;
    const word = wordAt(e.target);
    if (editing && word === selected) return;
    if (editing) stopEditing();
    setSelected(word);
  };

  const onDoubleClick = (e: React.MouseEvent) => {
    const word = wordAt(e.target);
    if (!word) return;
    touched.current = true;
    setSelected(word);
    setEditing(true);
    word.dataset.original ??= word.textContent ?? "";
    word.contentEditable = "plaintext-only";
    word.focus();
    getSelection()?.selectAllChildren(word);
  };

  function stopEditing() {
    if (!selected) return;
    selected.contentEditable = "false";
    if (!selected.textContent?.trim()) selected.textContent = selected.dataset.original ?? "";
    getSelection()?.removeAllRanges();
    setEditing(false);
  }

  const box = rectOf(selected);
  const hoverBox = hover && hover !== selected ? rectOf(hover) : null;
  const vars = (r: Rect) => ({ "--x": `${r.x}px`, "--y": `${r.y}px`, "--w": `${r.w}px`, "--h": `${r.h}px` }) as CSSProperties;

  return (
    <section className={styles.hero}>
      <div className={styles.inner}>
        <div
          ref={frame}
          className={styles.frame}
          data-editing={editing ? "" : undefined}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setHover(null)}
          onClick={onClick}
          onDoubleClick={onDoubleClick}
          onInput={() => remeasure((n) => n + 1)}
          onKeyDown={(e) => {
            if (editing && e.key === "Enter") {
              e.preventDefault();
              stopEditing();
            }
          }}
        >
          <span className={`${styles.guide} ${styles.guideTop}`} aria-hidden="true" />
          <span className={`${styles.guide} ${styles.guideBase}`} aria-hidden="true" />
          <span className={`${styles.guide} ${styles.guideLeft}`} aria-hidden="true" />

          <h1 className={styles.title}>
            {words.map((word, i) => (
              <Fragment key={i}>
                <span className={styles.mask}>
                  <span
                    data-word
                    {...(word.startsWith("*") ? { "data-key": "" } : {})}
                    className={styles.word}
                    style={{ "--i": i } as CSSProperties}
                    spellCheck={false}
                    suppressContentEditableWarning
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

          <span aria-hidden="true" className={styles.hover} data-on={hoverBox ? "" : undefined} style={hoverBox ? vars(hoverBox) : undefined} />

          <span aria-hidden="true" className={styles.selection} data-on={box ? "" : undefined} style={box ? vars(box) : undefined}>
            <span className={styles.handle} />
            <span className={styles.handle} />
            <span className={styles.handle} />
            <span className={styles.handle} />
            <span className={styles.layer}>{selected?.textContent}</span>
            <span className={styles.size}>{box ? `${Math.round(box.w)} × ${Math.round(box.h)}` : ""}</span>
          </span>
        </div>

        <div className={styles.meta}>{children}</div>
      </div>
    </section>
  );
}
