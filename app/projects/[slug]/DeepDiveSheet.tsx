"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { AnimateIcon } from "@/components/animate-ui/icons/icon";
import { Icon } from "@/components/ui";
import styles from "./page.module.scss";

interface DeepDiveSheetProps {
  title: string;
  minutes: number;
  children: ReactNode;
}

/** The full write-up, kept out of the way in a large sheet until the reader asks for it. */
export function DeepDiveSheet({ title, minutes, children }: DeepDiveSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  const open = useCallback(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    // Wide demos measure their frame on resize; the sheet is their frame now.
    window.dispatchEvent(new Event("resize"));
  }, []);

  const close = useCallback(() => {
    const dialog = ref.current;
    if (!dialog?.open || dialog.dataset.closing !== undefined) return;
    dialog.dataset.closing = "";
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      delete dialog.dataset.closing;
      dialog.close();
    };
    dialog.addEventListener("animationend", finish, { once: true });
    window.setTimeout(finish, 400); // in case the exit animation never runs
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onClose = () => {
      document.documentElement.style.overflow = "";
    };
    const onCancel = (event: Event) => {
      event.preventDefault(); // Esc animates out like the close button
      close();
    };
    dialog.addEventListener("close", onClose);
    dialog.addEventListener("cancel", onCancel);

    // A link straight to a section of the write-up opens the sheet at that section.
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id ? dialog.querySelector(`[id="${CSS.escape(id)}"]`) : null;
    if (target) {
      open();
      target.scrollIntoView();
    }

    return () => {
      dialog.removeEventListener("close", onClose);
      dialog.removeEventListener("cancel", onCancel);
      document.documentElement.style.overflow = "";
    };
  }, [open, close]);

  return (
    <>
      <AnimateIcon animateOnHover asChild>
        <button type="button" className={styles.deepDiveToggle} onClick={open} aria-haspopup="dialog">
          <span>Read the full case study</span>
          <span className={styles.deepDiveMeta}>{minutes} min read</span>
          <Icon name="arrow-up" size={18} className={styles.deepDiveIcon} />
        </button>
      </AnimateIcon>

      <dialog
        ref={ref}
        className={styles.sheet}
        aria-label={`${title}: full case study`}
        onClick={(event) => {
          if (event.target === event.currentTarget) close(); // a click on the backdrop
        }}
      >
        <div className={styles.sheetBar}>
          <span className={styles.sheetEdge} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <p className={styles.sheetTitle}>{title}</p>
          <button type="button" className={styles.sheetClose} onClick={close} aria-label="Close">
            <Icon name="x" size={20} />
          </button>
        </div>
        {children}
      </dialog>
    </>
  );
}
