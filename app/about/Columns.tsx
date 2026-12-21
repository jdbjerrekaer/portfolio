import { Reveal, stagger } from "@/components/Reveal";
import styles from "./page.module.scss";

export function Columns({ items }: { items: { title: string; text: string }[] }) {
  return (
    <Reveal className={styles.columns}>
      {items.map((item, index) => (
        <div key={item.title} className="reveal-item" style={stagger(index)}>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </div>
      ))}
    </Reveal>
  );
}
