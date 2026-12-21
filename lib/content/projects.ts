import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { z } from "zod";

// Define the project frontmatter schema
const projectSchema = z.object({
  title: z.string(),
  summary: z.string(),
  date: z.string(),
  role: z.string(),
  outcome: z.string().optional(),
  tags: z.array(z.string()),
  links: z.record(z.string(), z.string()).optional(),
  gallery: z
    .array(
      z.object({
        src: z.string(),
        alt: z.string(),
      })
    )
    .optional(),
  galleryLayout: z.enum(["mosaic", "landscape"]).optional().default("mosaic"),
  demoVideo: z
    .object({
      src: z.string(),
      label: z.string().optional(),
      poster: z.string().optional(),
    })
    .optional(),
  sectionNav: z
    .array(
      z.object({
        title: z.string(),
        id: z.string(),
      })
    )
    .optional(),
  coverImage: z.string().optional(),
  /** Silent 4:5 loop for the home page card. A .jpg with the same name is its poster. */
  coverLoop: z.string().endsWith(".mp4").optional(),
  /** The intro carries its own images beside the text (`StoryStep`), so no cover or gallery comes before it. */
  story: z.boolean().optional().default(false),
  featured: z.boolean().optional().default(false),
  comingSoon: z.boolean().optional().default(false),
  liveDemo: z.boolean().optional().default(false),
  // In-page anchor the header "Live demo" link scrolls to.
  demoAnchor: z.string().optional().default("live-demo"),
  // Interactive demo hoisted straight under the case study header, before the
  // video and gallery. Props map onto CramerDemoFrame; src is relative to the
  // case study page URL (e.g. "../../demos/yadl/index.html"; name the file, next dev does not serve folder indexes).
  heroDemo: z
    .object({
      src: z.string(),
      title: z.string().optional(),
      height: z.number().optional(),
      note: z.string().optional(),
    })
    .optional(),
  // Group on the /projects page. The homepage picks always show under "Start here" instead.
  section: z.enum(["product", "ai", "earlier"]).optional().default("product"),
  hidden: z.boolean().optional().default(false),
});

export type ProjectFrontmatter = z.infer<typeof projectSchema>;

export interface Project extends ProjectFrontmatter {
  slug: string;
  content: string;
}

const PROJECTS_DIR = path.join(process.cwd(), "content/projects");

/**
 * Get all project slugs for static generation
 */
export async function getProjectSlugs(): Promise<string[]> {
  if (!fs.existsSync(PROJECTS_DIR)) {
    return [];
  }

  const files = fs.readdirSync(PROJECTS_DIR);
  return files
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));
}

/**
 * Get a single project by slug
 */
export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const filePath = path.join(PROJECTS_DIR, `${slug}.mdx`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const fileContents = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(fileContents);

  // Validate frontmatter
  const parseResult = projectSchema.safeParse(data);

  if (!parseResult.success) {
    console.error(`Invalid frontmatter in ${slug}.mdx:`, parseResult.error);
    return null;
  }

  return {
    ...parseResult.data,
    slug,
    content,
  };
}

/**
 * Curated ordering for the most important case studies. Projects listed here
 * appear first (in this order); everything else falls back to date sorting.
 * Single source of truth shared by the projects listing and the home page.
 */
export const PROJECT_PRIORITY_ORDER = [
  // Homepage picks ("Start here" on /projects).
  "yadl",
  "viborg-motionscenter",
  "yet-another-countdown",
  // Product and client work.
  "adtraction-brands",
  "iriz",
  "cramer-ai-assistant",
  "adtraction-motion",
  "leadplatform",
  "billigskadedyr-redesign",
  // AI and automation.
  "indkob-grocery-agent",
  "openclaw-ai-assistant",
  "hermes-migration",
  // Earlier work.
  "aha-adaptive-home-audio",
  "biombrane",
];

/**
 * Get all projects, ordered by the curated priority list first, then by date
 * (newest first). Includes all projects, including those marked as comingSoon.
 */
export async function getAllProjects(): Promise<Project[]> {
  const slugs = await getProjectSlugs();
  const projects: Project[] = [];

  for (const slug of slugs) {
    const project = await getProjectBySlug(slug);
    if (project && !project.hidden) {
      projects.push(project);
    }
  }

  return projects.sort((a, b) => {
    const indexA = PROJECT_PRIORITY_ORDER.indexOf(a.slug);
    const indexB = PROJECT_PRIORITY_ORDER.indexOf(b.slug);

    if (indexA !== -1 && indexB !== -1) return indexA - indexB;
    if (indexA !== -1) return -1;
    if (indexB !== -1) return 1;

    // Fall back to date, newest first
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
}

/**
 * Get featured projects
 * Includes all projects marked as featured (may include comingSoon projects)
 */
export async function getFeaturedProjects(): Promise<Project[]> {
  // getAllProjects() already applies PROJECT_PRIORITY_ORDER as the curated
  // single source of truth. Re-sorting by date here used to undo that curation
  // on the home page, so what a hiring manager saw first was chosen by date.
  const projects = await getAllProjects();
  return projects.filter((project) => project.featured);
}

/**
 * Check if a project has a case study (has meaningful content)
 */
export function hasCaseStudy(project: Project): boolean {
  const trimmedContent = project.content.trim();
  // Consider it a case study if content exists and is more than just whitespace/newlines
  return trimmedContent.length > 0 && trimmedContent.length > 50;
}
