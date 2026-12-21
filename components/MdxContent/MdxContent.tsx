import { MDXRemote } from "next-mdx-remote/rsc";
import { ComponentProps } from "react";
import type React from "react";
import Image from "next/image";
import remarkGfm from "remark-gfm";
import { resolveAssetSrc } from "@/lib/utils/paths";
import { CramerDemoFrame } from "@/components/CramerDemoFrame";
import { BeforeAfter } from "@/components/BeforeAfter";
import { StoryStep } from "@/components/StoryStep";
import { KeyMetricDemo, ErrorStateDemo, LargeSwiperDemo, GetStartedChecklistDemo, FlipListDemo, LoadRevealDemo, ScrollShadowDemo, StaggerDemo, CopyMorphDemo, TooltipTimingDemo, BrandPeekDemo, MultiSelectBadgesDemo, TableDemo, GlobalSearchDemo, SidePanelResizeDemo, SidebarLogoMorphDemo } from "@/components/MotionDemos";

function getTextFromNode(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(getTextFromNode).join("");
  }

  return "";
}

function slugifyHeading(children: React.ReactNode) {
  return getTextFromNode(children)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

const components = {
  CramerDemoFrame,
  BeforeAfter,
  StoryStep,
  KeyMetricDemo, ErrorStateDemo, LargeSwiperDemo, GetStartedChecklistDemo, FlipListDemo, LoadRevealDemo, ScrollShadowDemo, StaggerDemo, CopyMorphDemo, TooltipTimingDemo, BrandPeekDemo, MultiSelectBadgesDemo, TableDemo, GlobalSearchDemo, SidePanelResizeDemo, SidebarLogoMorphDemo,
  h2: ({ children, className, id, ...props }: ComponentProps<"h2">) => (
    <h2 {...props} id={id ?? slugifyHeading(children)} className={`scroll-mt-20 ${className ?? ""}`.trim()}>
      {children}
    </h2>
  ),
  h3: ({ children, className, id, ...props }: ComponentProps<"h3">) => (
    <h3 {...props} id={id ?? slugifyHeading(children)} className={`scroll-mt-20 ${className ?? ""}`.trim()}>
      {children}
    </h3>
  ),
  a: ({ children, href, ...props }: ComponentProps<"a">) => (
    <a {...props} href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
      {children}
    </a>
  ),
  img: (props: ComponentProps<"img">) => {
    // Empty alt is valid only for decorative images. An <img> in a case study is
    // content, so a missing alt derives from the filename rather than passing an
    // empty string through, which would silently hide the image from a screen reader.
    const derivedAlt =
      props.alt ??
      (typeof props.src === "string"
        ? props.src
            .split("/")
            .pop()
            ?.replace(/\.[a-z0-9]+$/i, "")
            .replace(/[-_]+/g, " ")
            .trim() ?? ""
        : "");
    // Handle Next.js Image component for local images
    if (typeof props.src === "string" && props.src.startsWith("/")) {
      return (
        <Image
          src={resolveAssetSrc(props.src)}
          alt={derivedAlt}
          width={1200}
          height={675}
          className="my-8 rounded-lg w-full h-auto"
        />
      );
    }
    // Fallback to regular img for external images
    return <img {...props} alt={derivedAlt} className="my-8 rounded-lg w-full h-auto" />;
  },
  // Use <ProjectVideo src="/projects/.../demo.mp4" /> in MDX rather than a raw
  // <video><source/></video>. Lowercase HTML elements written literally in MDX
  // compile to plain intrinsic tags and bypass this components map, so a custom
  // (capitalized) component is the only reliable way to apply the base path —
  // required for assets to resolve under the GitHub Pages basePath (/portfolio).
  ProjectVideo: ({ src, className, ...props }: ComponentProps<"video">) => (
    <div className="my-8 rounded-lg overflow-hidden bg-[var(--color-background-secondary)] shadow-md">
      <video
        {...props}
        src={typeof src === "string" ? resolveAssetSrc(src) : src}
        className={`w-full h-auto ${className || ""}`}
        controls={props.controls ?? true}
        playsInline={props.playsInline ?? true}
        preload={props.preload ?? "metadata"}
      />
    </div>
  ),
};

interface MdxContentProps {
  source: string;
}

export function MdxContent({ source }: MdxContentProps) {
  return (
    <div className="prose">
      <MDXRemote source={source} components={components} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
    </div>
  );
}
