import type { ReactNode } from "react";
import { SectionHeader } from "@/components/ui";
import { Reveal, stagger } from "@/components/Reveal";
import styles from "./PickList.module.scss";

interface PickListProps {
  title: string;
  options: string[];
  active: number;
  onPick: (index: number) => void;
  children: ReactNode;
}

/** Heading and a list of choices on the left, what they control on the right. */
export function PickList({ title, options, active, onPick, children }: PickListProps) {
  return (
    <Reveal className={styles.layout}>
      <div>
        <SectionHeader title={title} className={styles.header} />
        <ul className={`${styles.options} reveal-item`}>
          {options.map((option, index) => (
            <li key={option}>
              <button
                type="button"
                className={styles.option}
                aria-pressed={index === active}
                data-label={option}
                onClick={() => onPick(index)}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="reveal-item" style={stagger(1)}>
        {children}
      </div>
    </Reveal>
  );
}
