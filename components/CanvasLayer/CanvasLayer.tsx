"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./CanvasLayer.module.scss";

// Anything a designer would click on a Figma canvas. An explicit [data-layer] ancestor wins over these.
const LAYER = "h1, h2, h3, h4, p, blockquote, figure, img, video, a, button";
const EDITABLE = "h1, h2, h3, h4, p, blockquote, [data-layer]";

const nameOf = (el: HTMLElement) =>
  el.dataset.name ||
  (el instanceof HTMLImageElement ? el.alt || "Image" : "") ||
  (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 32) ||
  el.tagName.toLowerCase();

const canEdit = (el: HTMLElement) =>
  el.matches(EDITABLE) && !el.closest("a, button") && !el.querySelector("a, button, img, [data-letter], [data-layer]");

/**
 * Turns what it wraps into a Figma canvas: hover outlines a layer, click selects it with
 * handles, name and size, double-click edits text in place, Escape or empty space deselects.
 * Links and buttons keep working on click, like hotspots in a prototype.
 */
export function CanvasLayer({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<HTMLElement | null>(null);
  const [selected, setSelected] = useState<HTMLElement | null>(null);
  const [editing, setEditing] = useState(false);
  const [, tick] = useState(0);
  const frame = useRef(0);
  const lastSel = useRef<CSSProperties>(undefined);
  const lastHov = useRef<CSSProperties>(undefined);

  const layerAt = (target: EventTarget | null) => {
    const t = target as HTMLElement | null;
    const el = t?.closest<HTMLElement>("[data-layer]") ?? t?.closest<HTMLElement>(LAYER);
    return el && root.current?.contains(el) && !el.closest("[data-canvas-ignore]") ? el : null;
  };
  const redraw = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => tick((n) => n + 1));
  };

  const stopEditing = () => {
    if (!selected || !editing) return;
    selected.contentEditable = "false";
    if (!selected.textContent?.trim()) selected.textContent = selected.dataset.original ?? "";
    getSelection()?.removeAllRanges();
    setEditing(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !selected) return;
      if (editing) stopEditing();
      else setSelected(null);
    };
    // Lets a section script a selection, e.g. the hero's load demo.
    const onScripted = (e: Event) => {
      const { el, release } = (e as CustomEvent<{ el: HTMLElement; release?: boolean }>).detail;
      setSelected((cur) => (release ? (cur === el ? null : cur) : el));
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("canvas:select", onScripted);
    window.addEventListener("scroll", redraw, { passive: true });
    window.addEventListener("resize", redraw);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("canvas:select", onScripted);
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("resize", redraw);
    };
  });

  const onClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("a, button")) return;
    const layer = layerAt(target);
    if (editing && layer === selected) return;
    stopEditing();
    setSelected(layer);
  };

  const onDoubleClick = (e: React.MouseEvent) => {
    const layer = layerAt(e.target);
    if (!layer || !canEdit(layer)) return;
    setSelected(layer);
    setEditing(true);
    layer.dataset.original ??= layer.textContent ?? "";
    layer.contentEditable = "plaintext-only";
    layer.spellcheck = false;
    layer.focus();
    getSelection()?.selectAllChildren(layer);
  };

  const rect = (el: HTMLElement | null) => {
    const r = el?.getBoundingClientRect();
    return r && r.width > 0 ? ({ "--x": `${r.left}px`, "--y": `${r.top}px`, "--w": `${r.width}px`, "--h": `${r.height}px` } as CSSProperties) : undefined;
  };
  const sel = rect(selected);
  const hov = hover !== selected ? rect(hover) : undefined;
  // Keep the last position while the box fades out, so it never flashes at the top-left corner.
  if (sel) lastSel.current = sel;
  if (hov) lastHov.current = hov;
  const size = selected?.getBoundingClientRect();

  return (
    <div
      ref={root}
      className={styles.root}
      data-editing={editing ? "" : undefined}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        setHover(layerAt(e.target));
        redraw();
      }}
      onPointerLeave={() => setHover(null)}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onInput={redraw}
      onKeyDown={(e) => {
        if (editing && e.key === "Enter") {
          e.preventDefault();
          stopEditing();
        }
      }}
    >
      {children}
      <span aria-hidden="true" className={styles.hover} data-on={hov ? "" : undefined} style={hov ?? lastHov.current} />
      <span aria-hidden="true" className={styles.selection} data-on={sel ? "" : undefined} style={sel ?? lastSel.current}>
        <span className={styles.handle} />
        <span className={styles.handle} />
        <span className={styles.handle} />
        <span className={styles.handle} />
        <span className={styles.layer}>{selected ? nameOf(selected) : ""}</span>
        <span className={styles.size}>{size ? `${Math.round(size.width)} × ${Math.round(size.height)}` : ""}</span>
      </span>
    </div>
  );
}
