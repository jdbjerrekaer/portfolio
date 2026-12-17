"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AutoScroll from "embla-carousel-auto-scroll";
import useEmblaCarousel from "embla-carousel-react";
import { Tooltip, ImageModal } from "@/components/ui";
import styles from "./DesignCarousel.module.scss";

type EmblaOptions = NonNullable<Parameters<typeof useEmblaCarousel>[0]>;

export interface CarouselItem {
  kind: "desktop" | "iphone";
  label: string;
  tooltip?: string;
  image?: string; // Optional image path to use instead of placeholder
  description?: string; // Optional description/caption shown in fullscreen modal
}

interface DesignCarouselProps {
  items: CarouselItem[];
}

export function DesignCarousel({ items }: DesignCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const mobileSwipeRef = useRef({ startX: 0, startY: 0, moved: false });
  const animationFrameRef = useRef<number | null>(null);
  const offsetRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  // Width of one set of items (first item of the copy minus first item), kept current as images load.
  const periodRef = useRef(0);
  const wheelLockUntilRef = useRef(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  // One deliberate pause for every deliberate motion. A visible control because
  // prefers-reduced-motion is an OS preference, not an in-the-moment need.
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isManuallyScrolling, setIsManuallyScrolling] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobileCarousel, setIsMobileCarousel] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ src: string; alt: string; description?: string } | null>(null);
  const currentSpeedRef = useRef<number>(30); // pixels per second
  const baseSpeed = 30; // pixels per second
  const crawlSpeed = baseSpeed * 0.3;
  const manualScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartXRef = useRef<number>(0);
  const touchStartOffsetRef = useRef<number>(0);
  const mouseStartXRef = useRef<number>(0);
  const mouseStartOffsetRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const dragThresholdRef = useRef<number>(5); // Minimum pixels to move before considering it a drag
  const hasMovedRef = useRef<boolean>(false);
  const lastDragEndTimeRef = useRef<number>(0);
  const hoveredImageRef = useRef<HTMLImageElement | null>(null);
  const emblaOptions = useMemo<EmblaOptions>(
    () => ({
      align: "start",
      containScroll: false,
      dragFree: true,
      loop: true,
    }),
    []
  );
  const emblaAutoScroll = useMemo(
    () =>
      AutoScroll({
        playOnInit: !prefersReducedMotion,
        speed: 0.45,
        startDelay: 700,
        stopOnFocusIn: true,
        stopOnInteraction: false,
        stopOnMouseEnter: false,
      }),
    [prefersReducedMotion]
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(emblaOptions, [emblaAutoScroll]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const handleChange = (event: MediaQueryList | MediaQueryListEvent) => {
      setIsMobileCarousel(event.matches);
    };

    handleChange(mediaQuery);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Check for reduced motion preference (reactive)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (isMobileCarousel || !trackRef.current) return;

    const track = trackRef.current;
    const measure = () => {
      const copyStart = track.children[items.length] as HTMLElement | undefined;
      const first = track.children[0] as HTMLElement | undefined;
      periodRef.current = copyStart && first ? copyStart.offsetLeft - first.offsetLeft : 0;
    };

    measure();
    // Images change the track's width when they load, so re-measure whenever it resizes.
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [items, isMobileCarousel]);

  // Keep the offset inside one period so the loop seam never shows.
  const wrapOffset = (offset: number) => {
    const period = periodRef.current;
    if (period <= 0) return offset;
    const wrapped = offset % period;
    return wrapped > 0 ? wrapped - period : wrapped;
  };

  // Handle manual scroll timeout - resume auto-scroll after user stops
  const handleManualScrollEnd = () => {
    if (manualScrollTimeoutRef.current) {
      clearTimeout(manualScrollTimeoutRef.current);
    }
    setIsManuallyScrolling(true);
    manualScrollTimeoutRef.current = setTimeout(() => {
      setIsManuallyScrolling(false);
    }, 1500); // Resume auto-scroll after 1.5 seconds of inactivity
  };

  const pauseMobileAutoScroll = () => {
    if (manualScrollTimeoutRef.current) {
      clearTimeout(manualScrollTimeoutRef.current);
    }
    setIsManuallyScrolling(true);
  };

  // Mouse wheel scroll handler
  useEffect(() => {
    if (isMobileCarousel) return;

    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      // A trackpad swipe mixes vertical noise into its horizontal motion, especially in the
      // momentum tail. Once a gesture starts sideways, keep it sideways until it goes quiet,
      // instead of dropping the events where deltaY happens to win.
      const now = e.timeStamp;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        wheelLockUntilRef.current = now + 200;
      } else if (now > wheelLockUntilRef.current) {
        return; // a vertical scroll: let the page have it
      } else {
        wheelLockUntilRef.current = now + 200;
      }

      e.preventDefault();
      handleManualScrollEnd();

      const pixels = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX; // line-based wheels
      offsetRef.current = wrapOffset(offsetRef.current - pixels);

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleWheel);
  }, [isMobileCarousel]);

  // Mouse drag handlers
  useEffect(() => {
    if (isMobileCarousel) return;

    const container = containerRef.current;
    if (!container) return;

    const handleMouseDown = (e: MouseEvent) => {
      // Only start drag on left mouse button
      if (e.button !== 0) return;
      
      isDraggingRef.current = true;
      hasMovedRef.current = false;
      mouseStartXRef.current = e.clientX;
      mouseStartOffsetRef.current = offsetRef.current;
      setIsManuallyScrolling(true);
      
      // Change cursor to grabbing
      container.style.cursor = "grabbing";
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      
      const deltaX = Math.abs(mouseStartXRef.current - e.clientX);
      
      // Only start dragging if moved beyond threshold
      if (deltaX > dragThresholdRef.current) {
        hasMovedRef.current = true;
        e.preventDefault();
        
        const scrollDeltaX = mouseStartXRef.current - e.clientX;
        offsetRef.current = wrapOffset(mouseStartOffsetRef.current - scrollDeltaX);
        
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
        }
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (isDraggingRef.current) {
        // If we moved beyond threshold, prevent default to stop link clicks
        if (hasMovedRef.current) {
          e.preventDefault();
          lastDragEndTimeRef.current = e.timeStamp;
        }
        
        isDraggingRef.current = false;
        hasMovedRef.current = false;
        container.style.cursor = "grab";
        handleManualScrollEnd();
      }
    };

    const handleMouseLeave = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        container.style.cursor = "grab";
        handleManualScrollEnd();
      }
    };

    container.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    container.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      container.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      container.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [isMobileCarousel]);

  // Touch scroll handlers
  useEffect(() => {
    if (isMobileCarousel) return;

    const container = containerRef.current;
    if (!container) return;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartXRef.current = e.touches[0].clientX;
      touchStartOffsetRef.current = offsetRef.current;
      setIsManuallyScrolling(true);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!touchStartXRef.current) return;
      
      const deltaX = touchStartXRef.current - e.touches[0].clientX;
      offsetRef.current = wrapOffset(touchStartOffsetRef.current - deltaX);
      
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }
    };

    const handleTouchEnd = () => {
      touchStartXRef.current = 0;
      handleManualScrollEnd();
    };

    container.addEventListener("touchstart", handleTouchStart, { passive: true });
    container.addEventListener("touchmove", handleTouchMove, { passive: true });
    container.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchmove", handleTouchMove);
      container.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isMobileCarousel]);

  useEffect(() => {
    if (isMobileCarousel || prefersReducedMotion || isManuallyScrolling || isModalOpen || isFocusWithin || isPausedByUser) {
      return;
    }

    lastTimeRef.current = performance.now();

    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastTimeRef.current) / 1000; // Convert to seconds
      lastTimeRef.current = currentTime;

      // Hold still while the reader is engaged with the marquee (hover, focus,
      // or the pause control) instead of only slowing it.
      const targetSpeed = isHovered || isFocusWithin || isPausedByUser ? 0 : baseSpeed;
      currentSpeedRef.current += (targetSpeed - currentSpeedRef.current) * 0.08; // Lerp factor

      // Update offset
      offsetRef.current = wrapOffset(offsetRef.current - currentSpeedRef.current * deltaTime);

      // Apply transform
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (manualScrollTimeoutRef.current) {
        clearTimeout(manualScrollTimeoutRef.current);
      }
    };
  }, [isHovered, prefersReducedMotion, isManuallyScrolling, isModalOpen, isFocusWithin, isPausedByUser, baseSpeed, crawlSpeed, isMobileCarousel]);

  useEffect(() => {
    const autoScroll = emblaApi?.plugins().autoScroll;
    if (!autoScroll) {
      return;
    }

    if (!isMobileCarousel || prefersReducedMotion || isManuallyScrolling || isModalOpen) {
      autoScroll.stop();
      return;
    }

    autoScroll.play(0);
  }, [emblaApi, isManuallyScrolling, isMobileCarousel, isModalOpen, prefersReducedMotion]);

  // Generate placeholder SVG data URLs
  const getPlaceholderImage = (kind: "desktop" | "iphone", index: number): string => {
    const width = kind === "desktop" ? 580 : 165;
    const height = 360;
    const bgColor = kind === "desktop" ? "#f5f5f7" : "#e5e5e7";
    const textColor = "#5f6673";

    const svg = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${width}" height="${height}" fill="${bgColor}"/>
        <text x="50%" y="50%" font-family="system-ui, -apple-system" font-size="14" fill="${textColor}" text-anchor="middle" dominant-baseline="middle">
          ${kind === "desktop" ? "Desktop" : "iPhone"} Design ${index + 1}
        </text>
      </svg>
    `.trim();

    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  };

  // Get image source - use provided image or fallback to placeholder
  const getImageSrc = (item: CarouselItem, index: number): string => {
    if (item.image) {
      return item.image;
    }
    return getPlaceholderImage(item.kind, index % items.length);
  };

  const handleImageMouseMove = (event: React.MouseEvent<HTMLImageElement>, index: number) => {
    if (prefersReducedMotion || isManuallyScrolling) {
      return;
    }

    const img = event.currentTarget;
    const rect = img.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const width = rect.width;
    const height = rect.height;

    // Apply parallax effect
    const xPercent = (x / width - 0.5) * 2; // -1 to 1
    const yPercent = (y / height - 0.5) * 2; // -1 to 1
    
    // Keep the parallax close to the resting state so the image feels reactive, not theatrical.
    const item = items[index % items.length];
    const maxMove = item.kind === "desktop" ? 8 : 4;
    const moveX = xPercent * maxMove;
    const moveY = yPercent * maxMove;
    
    img.style.setProperty('--parallax-x', `${moveX}px`);
    img.style.setProperty('--parallax-y', `${moveY}px`);
    hoveredImageRef.current = img;
  };

  // Handle image click to open modal
  const handleImageClick = (e: React.MouseEvent<HTMLElement>, kind: "desktop" | "iphone", index: number) => {
    // Don't open modal if user was dragging (check if drag ended recently)
    const timeSinceDragEnd = e.timeStamp - lastDragEndTimeRef.current;
    if (hasMovedRef.current || timeSinceDragEnd < 100) {
      return;
    }
    
    e.preventDefault();
    e.stopPropagation();
    
    const actualIndex = index % items.length;
    const item = items[actualIndex];
    const imageSrc = getImageSrc(item, actualIndex);
    const imageAlt = `${item.label} - ${kind === "desktop" ? "Desktop" : "iPhone"} design ${actualIndex + 1}`;
    
    setSelectedImage({ src: imageSrc, alt: imageAlt, description: item.description });
    setIsModalOpen(true);
  };

  const handleMobilePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    pauseMobileAutoScroll();
    mobileSwipeRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
  };

  const handleMobilePointerEnd = () => {
    handleManualScrollEnd();
  };

  const handleMobilePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const deltaX = Math.abs(event.clientX - mobileSwipeRef.current.startX);
    const deltaY = Math.abs(event.clientY - mobileSwipeRef.current.startY);

    if (deltaX > 8 || deltaY > 8) {
      mobileSwipeRef.current.moved = true;
    }
  };

  const handleMobileImageClick = (e: React.MouseEvent<HTMLElement>, kind: "desktop" | "iphone", index: number) => {
    if (mobileSwipeRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      mobileSwipeRef.current.moved = false;
      return;
    }

    handleImageClick(e, kind, index);
  };

  // Handle modal close
  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedImage(null);
  };

  // Duplicate items for seamless loop
  const duplicatedItems = [...items, ...items];
  if (isMobileCarousel) {
    return (
      <>
        <section className={styles.carouselSection} aria-label="Design carousel">
          <div
            ref={emblaRef}
            className={styles.mobileContainer}
            onPointerUp={handleMobilePointerEnd}
            onPointerCancel={handleMobilePointerEnd}
            onWheel={handleManualScrollEnd}
          >
            <div className={styles.mobileTrack}>
              {items.map((item, index) => (
                <div key={`${item.kind}-${item.label}`} className={`${styles.mobileItem} ${styles[item.kind]}`}>
                  <button
                    type="button"
                    className={styles.imageWrapper}
                    onPointerDown={handleMobilePointerDown}
                    onPointerMove={handleMobilePointerMove}
                    onClick={(e) => handleMobileImageClick(e, item.kind, index)}
                    aria-label={`Open ${item.label} ${item.kind === "desktop" ? "desktop" : "iPhone"} design ${index + 1}`}
                  >
                    <img
                      src={getImageSrc(item, index)}
                      alt={`${item.label} - ${item.kind === "desktop" ? "Desktop" : "iPhone"} design ${index + 1}`}
                      className={styles.image}
                      draggable={false}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
        {selectedImage && (
          <ImageModal
            isOpen={isModalOpen}
            onClose={handleModalClose}
            imageSrc={selectedImage.src}
            imageAlt={selectedImage.alt}
            description={selectedImage.description}
          />
        )}
      </>
    );
  }

  return (
    <>
      <section className={styles.carouselSection} aria-label="Design carousel">
        <div className={styles.pauseRow}>
          <button
            type="button"
            className={styles.pauseButton}
            onClick={() => setIsPausedByUser((current) => !current)}
            aria-pressed={isPausedByUser}
            aria-label={isPausedByUser ? "Resume design carousel" : "Pause design carousel"}
          >
            {isPausedByUser ? "Resume" : "Pause"}
          </button>
        </div>
        <div
          ref={containerRef}
          className={styles.container}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          // Pausing on focus is the keyboard and screen-reader equivalent of the
          // hover pause: a reader tabbing through the marquee needs the motion to
          // hold still, not only slow.
          onFocusCapture={() => setIsFocusWithin(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsFocusWithin(false);
            }
          }}
        >
          <div ref={trackRef} className={styles.track}>
            {duplicatedItems.map((item, index) => {
              const isItemHovered = hoveredIndex === index;
              const isDuplicatedItem = index >= items.length;
              
              return (
                <div
                  key={`${item.kind}-${index}`}
                  className={`${styles.item} ${styles[item.kind]} ${isItemHovered ? styles.hovered : ""}`}
                  onMouseEnter={() => {
                    setHoveredIndex(index);
                    setIsHovered(true);
                  }}
                  onMouseLeave={() => {
                    setHoveredIndex(null);
                    setIsHovered(false);
                    if (hoveredImageRef.current) {
                      hoveredImageRef.current.style.setProperty('--parallax-x', '0px');
                      hoveredImageRef.current.style.setProperty('--parallax-y', '0px');
                      hoveredImageRef.current = null;
                    }
                  }}
                >
                  <Tooltip
                    content={item.tooltip || item.label}
                    delay={180}
                    className="tooltip-glass"
                    placement="top"
                    followCursor
                  >
                    <button
                      type="button"
                      className={styles.imageWrapper}
                      onClick={(e) => handleImageClick(e, item.kind, index)}
                      // The seamless-loop copy is decorative duplication, not extra
                      // content: it stays out of the tab order so a keyboard reader
                      // meets 16 carousel items, not 32.
                      tabIndex={isDuplicatedItem ? -1 : 0}
                      aria-label={`Open ${item.label} ${item.kind === "desktop" ? "desktop" : "iPhone"} design ${(index % items.length) + 1}`}
                    >
                      <img
                        src={getImageSrc(item, index)}
                        alt={`${item.label} - ${item.kind === "desktop" ? "Desktop" : "iPhone"} design ${(index % items.length) + 1}`}
                        className={styles.image}
                        draggable={false}
                        onMouseMove={(e) => handleImageMouseMove(e, index)}
                      />
                    </button>
                  </Tooltip>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      {selectedImage && (
        <ImageModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          imageSrc={selectedImage.src}
          imageAlt={selectedImage.alt}
          description={selectedImage.description}
        />
      )}
    </>
  );
}
