"use client";

import { useLayoutEffect, type RefObject } from "react";

// Centres a block on the viewport, up to maxWidth and keeping a 16px gutter. Case study text sits
// left of centre on the page, so CSS relative to the text column can't centre wider blocks.
// Margins, not transform, so fixed-position descendants (fullscreen, modals) still anchor to the viewport.
export function useCenteredWide(ref: RefObject<HTMLElement | null>, maxWidth: number, enabled = true) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    el.dataset.wide = ""; // CaseStudyToc hides while a wide block passes under it
    const fit = () => {
      el.style.width = "";
      el.style.marginLeft = "";
      // Inside the full case study sheet, the sheet is the frame; it is only measurable while open.
      const sheet = el.closest("dialog");
      if (sheet && !sheet.open) return;
      const frameLeft = sheet ? sheet.getBoundingClientRect().left : 0;
      const viewport = sheet ? sheet.clientWidth : document.documentElement.clientWidth;
      const width = Math.min(maxWidth, viewport - 32);
      const left = el.getBoundingClientRect().left - frameLeft;
      el.style.width = `${width}px`;
      el.style.marginLeft = `${(viewport - width) / 2 - left}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      delete el.dataset.wide;
    };
  }, [ref, maxWidth, enabled]);
}
