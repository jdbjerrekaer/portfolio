"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { ImageModal } from "@/components/ui";
import { resolveAssetSrc } from "@/lib/utils/paths";
import styles from "./StoryStep.module.scss";

interface StoryStepProps {
  title: string;
  image?: string;
  alt?: string;
  /** A live demo instead of an image. */
  media?: ReactNode;
  /** Portrait phone screenshot: shown whole instead of filling the frame. */
  phone?: boolean;
  /** Diagram, GIF or crop: shown in its own proportions instead of cropped to the frame. */
  whole?: boolean;
  children: ReactNode;
}

/** One point of a case study with the screen that proves it beside it. */
export function StoryStep({ title, image, alt = "", media, phone, whole, children }: StoryStepProps) {
  const [isOpen, setIsOpen] = useState(false);
  const src = image ? resolveAssetSrc(image) : "";

  return (
    <section className={styles.step}>
      {media ? (
        <div className={styles.media}>{media}</div>
      ) : (
        <button
          type="button"
          className={`${styles.frame} ${whole ? styles.whole : phone ? styles.tall : ""}`}
          onClick={() => setIsOpen(true)}
          aria-label={`Open image: ${alt}`}>
          {whole ? (
            <img src={src} alt={alt} loading="lazy" decoding="async" />
          ) : phone ? (
            <Image src={src} alt={alt} width={780} height={1688} className={styles.phone} />
          ) : (
            <Image src={src} alt={alt} fill sizes="(max-width: 860px) 100vw, 640px" className={styles.image} />
          )}
        </button>
      )}
      <div className={styles.text}>
        <h3>{title}</h3>
        {children}
      </div>
      {isOpen && <ImageModal isOpen onClose={() => setIsOpen(false)} imageSrc={src} imageAlt={alt} description={alt} />}
    </section>
  );
}
