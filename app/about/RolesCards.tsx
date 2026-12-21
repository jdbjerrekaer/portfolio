import { Reveal, stagger } from "@/components/Reveal";
import { SectionHeader } from "@/components/ui";
import { roles } from "./aboutData";
import styles from "./page.module.scss";

/** Experience as a CV ledger: years on the left, role and what I did on the right. */
export function RolesCards() {
  return (
    <div className={styles.split}>
      <div className={styles.splitIntro}>
        <SectionHeader title="Experience" />
      </div>
      <Reveal as="ol" className={styles.roles}>
        {roles.map((role, index) => (
          <li key={role.title} className={`${styles.role} reveal-item`} style={stagger(index)}>
            <span className={styles.roleYears}>{role.years}</span>
            <div>
              <h3 className={styles.roleTitle}>{role.title}</h3>
              <p className={styles.roleCompany}>
                {role.company}
                {role.badge === "current" && (
                  <span className={styles.current}>
                    <span className={styles.currentDot} aria-hidden="true" />
                    Current
                  </span>
                )}
                {role.badge === "merged" && <span className={styles.merged}>Merged into Adtraction</span>}
              </p>
              <p className={styles.roleSummary}>{role.summary}</p>
              {role.items && (
                <ul className={styles.roleItems}>
                  {role.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </div>
          </li>
        ))}
      </Reveal>
    </div>
  );
}
