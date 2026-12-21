export interface Role {
  title: string;
  company: string;
  years: string;
  badge?: "current" | "merged";
  summary: string;
  items?: string[];
}

export const roles: Role[] = [
  {
    title: "Product Design Engineer",
    company: "Adtraction",
    years: "2026 to now",
    badge: "current",
    summary: "I own product design across platform features, from research and concept to build and QA.",
    items: [
      "Maintain the design system, motion system and shared UI Toolkit with developers",
      "Work with Product Management on requirements, roadmap and quality in production",
    ],
  },
  {
    title: "UX Engineer",
    company: "Adtraction",
    years: "2022 to 2026",
    summary: "I improved the internal staff, partner and brand tools, working closely with engineering from design to code.",
    items: [
      "Shipped YADL, a Figma plugin for design-system QA now used by 500+ users globally",
      "Contributed to LeadPlatform after Adservice merged into Adtraction",
    ],
  },
  {
    title: "Lead UI/UX Designer",
    company: "Adservice",
    years: "2020 to 2022",
    badge: "merged",
    summary: "I led LeadPlatform, where brands use quizzes, contests and calendars to capture marketing leads.",
    items: [
      "Built and maintained design systems for 4 products",
      "Designed and coded Angular web experiences",
      "Wrote technical guides that help partners integrate with the platform",
    ],
  },
  {
    title: "UI/UX Associate",
    company: "No Zebra",
    years: "2019 to 2020",
    summary: "I ran benchmarks, UX reviews and audits for clients, and provided IT support.",
  },
  {
    title: "BSc in Technical Interaction Design",
    company: "Aarhus University",
    years: "Graduated 2021",
    summary: "Human-computer interaction, UX and interaction design.",
  },
];

export const approach = [
  {
    title: "Understand the problem",
    text: "I map the workflow, its constraints and what customers say about it, then agree what success looks like.",
  },
  {
    title: "Design close to the build",
    text: "I prototype the flow before the details, and work with developers while the feature is being built.",
  },
  {
    title: "Protect the quality",
    text: "I test what shipped against what was designed, and keep the design system in order.",
  },
];

export const skills = [
  {
    title: "Design",
    text: "Product, interaction and visual design. Design systems, motion, prototyping, accessibility and usability testing.",
  },
  {
    title: "Development",
    text: "React, Next.js and TypeScript. SCSS, Tailwind, design tokens, Storybook and component documentation.",
  },
  {
    title: "Product",
    text: "Journey mapping, requirements, roadmap input, feature QA and analytics. Figma, FigJam and Git.",
  },
];
