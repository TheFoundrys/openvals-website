import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import styles from "./HomePackages.module.css";

type Package = {
  title: string;
  desc: string;
  outcomes: string[];
  href: string;
};

/** Home page: the free assessment first, then the paid engagements as a list */
export default function HomePackages({ packages }: { packages: Package[] }) {
  const [start, ...others] = packages;

  return (
    <section aria-labelledby="packages-title">
      <h2 id="packages-title" className={styles.title}>
        Start with the right level of AI assurance.
      </h2>

      <div className={styles.panel}>
        <div className={styles.start}>
          <p className={styles.free}>Free</p>
          <h3 className={styles.startTitle}>{start.title}</h3>
          <p className={styles.desc}>{start.desc}</p>
          <ul className={styles.outcomes}>
            {start.outcomes.map((outcome) => (
              <li key={outcome}>
                <Check size={16} aria-hidden="true" />
                {outcome}
              </li>
            ))}
          </ul>
          <Link href={start.href} className={styles.button}>
            Get Free Assessment <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <ul className={styles.list}>
          {others.map((pkg) => (
            <li key={pkg.title}>
              <Link href={pkg.href} className={styles.row}>
                <span className={styles.rowText}>
                  <span className={styles.rowTitle}>{pkg.title}</span>
                  <span className={styles.desc}>{pkg.desc}</span>
                  <span className={styles.rowOutcomes}>
                    <span>You get:</span> {pkg.outcomes.join(", ").toLowerCase()}
                  </span>
                </span>
                <ArrowRight size={20} className={styles.arrow} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
