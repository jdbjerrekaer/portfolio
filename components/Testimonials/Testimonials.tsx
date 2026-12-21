"use client";

import { useState } from "react";
import { Section, SectionHeader } from "@/components/ui";
import { Reveal, stagger } from "@/components/Reveal";
import styles from "./Testimonials.module.scss";

interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
}

// Consent ledger (audited 2026-09-22, verbal consent relayed by Jonatan, per person, dated):
// - Oscar Ternevid (2026-09-22), Johannes Pedersen, Kristoffer Hvitfeldt, Simon Knudsen, Frej Korsgaard (all: 2026-09-21): named quotes cleared.
// - Christian Longberg (2026-09-21): named quote cleared, title publicly verifiable (adtraction.com/about).
// - Max Bågling (2026-09-21): named quote cleared. Full name confirmed by Jonatan 2026-09-22.
// - Andreas Hagström (2026-10-30): named quote cleared. CFO title per Jonatan, not yet publicly verified.
// - External partner quotes: attributed by role + country + year only, never by name or company, per the partner-feedback corpus rules (private feedback emails).
// Quotes are trimmed verbatim units (sentence bounds only). No salary or exit-dispute context anywhere near these. No screenshots published.
const testimonials: Testimonial[] = [
  {
    quote:
      "Jonatan's Figma files are the ones I don't have to ask questions about. The details and layering are already resolved when they reach me.",
    author: "Oscar Ternevid",
    role: "Senior Software Developer",
    company: "Adtraction",
  },
  {
    quote:
      "Having joined us as a Designer and subsequently stepping into his role as Product Design Engineer, he has demonstrated exceptional professional growth, deep platform expertise, and an outstanding eye for detail.",
    author: "Max Bågling",
    role: "Tech Lead",
    company: "Adtraction",
  },
  {
    quote:
      "We've learned a lot from you, and we'll try to continue on the path you've helped create.",
    author: "Christian Longberg",
    role: "CTO & Co-Founder",
    company: "Adtraction",
  },
  {
    quote:
      "It's been a pleasure working with you and to see what you've done with the platform.",
    author: "Andreas Hagström",
    role: "CFO",
    company: "Adtraction",
  },
  {
    quote:
      "I've been looking around, and honestly, your platform is undoubtedly the best on the market, by far. And I've studied several.",
    author: "Partner in Spain",
    role: "Affiliate partner",
    company: "2026",
  },
  {
    quote:
      "First of all, I think the rework was really well done and an actual upgrade.",
    author: "Partner in Germany",
    role: "Affiliate partner",
    company: "2026",
  },
  {
    quote:
      "A great thing about how he works is how his designs are structured. It is easy for me as a developer to follow his idea of how the UI should be built and which components to use.",
    author: "Johannes Pedersen",
    role: "Software Developer",
    company: "Adtraction / Adservice",
  },
  {
    quote:
      "He has helped me better understand what makes a great interface, which helped me finish tasks faster and with fewer corrections.",
    author: "Kristoffer Hvitfeldt",
    role: "Developer",
    company: "Adservice / Adtraction",
  },
  {
    quote:
      "Jonatan is kind, transparent, and a really good team player. He is very good at both taking and giving feedback, and he is key to my own performance.",
    author: "Simon Knudsen",
    role: "Product Designer",
    company: "Adservice",
  },
  {
    quote:
      "Jonatan adapted quickly and helped get a strong design team up and running. He has delivered good results and is already off to a strong start on the new platform.",
    author: "Frej Korsgaard",
    role: "Tech Lead & Scrum Master",
    company: "Adtraction / Adservice",
  },
];

/** One large quote at a time; the names pick which. */
export function Testimonials() {
  const [active, setActive] = useState(0);

  return (
    <Section variant="subtle" className={styles.testimonials}>
      <Reveal className={styles.layout}>
        <div>
          <SectionHeader title="What people say" className={styles.header} />
          <ul className={`${styles.people} reveal-item`}>
            {testimonials.map((testimonial, index) => (
              <li key={testimonial.author}>
                <button
                  type="button"
                  className={styles.person}
                  aria-pressed={index === active}
                  data-name={testimonial.author}
                  onClick={() => setActive(index)}
                >
                  {testimonial.author}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Every quote shares one grid cell, so the longest sets the height and nothing below moves. */}
        <div className={`${styles.stage} reveal-item`} style={stagger(1)} aria-live="polite">
          {testimonials.map((testimonial, index) => (
            <figure key={testimonial.author} className={styles.quote} data-active={index === active}>
              <blockquote className={styles.quoteText}>
                <p>{`\u201C${testimonial.quote}\u201D`}</p>
              </blockquote>
              <figcaption className={styles.author}>
                <span className={styles.name}>{testimonial.author}</span>
                <span className={styles.role}>
                  {testimonial.role}, {testimonial.company}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
