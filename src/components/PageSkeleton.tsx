import type { CSSProperties, ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import styles from "./PageSkeleton.module.css";

/**
 * Loading screens, used by the loading.tsx files. Next.js shows one when a page
 * takes a moment to open. Each has the shape of its page, so little moves when
 * the content arrives.
 */

/** A grey bar in place of a line of text */
function Bar({ width = "100%", height = 12 }: { width?: CSSProperties["width"]; height?: number }) {
  return <span className={styles.bar} style={{ width, height }} />;
}

const times = (count: number, item: (index: number) => ReactNode) => Array.from({ length: count }, (_, i) => item(i));

function Shell({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <>
      <Header />
      <main className={styles.page} aria-busy="true">
        <p className="sr-only" role="status">
          Loading {label}
        </p>
        <div className={`${styles.container} ${className}`}>{children}</div>
      </main>
      <Footer />
    </>
  );
}

/** The real title, so it is readable at once */
function Title({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </div>
  );
}

/** Filters on the left, results on the right: /models and /datasets */
export function ListSkeleton({ title, subtitle, columns = 1 }: { title: string; subtitle: string; columns?: 1 | 2 }) {
  return (
    <Shell label={title}>
      <Title title={title} subtitle={subtitle} />
      <div className={`${styles.listLayout} ${styles.pulse}`} aria-hidden="true">
        <div className={styles.filters}>
          {times(3, (i) => (
            <div key={i} className={styles.stack}>
              <Bar width="45%" height={14} />
              <div className={styles.chips}>
                {times(5, (n) => (
                  <Bar key={n} width={72 + ((n * 23) % 48)} height={30} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className={styles.stack}>
          <Bar height={32} />
          <div className={columns === 2 ? styles.twoColumns : styles.rows}>
            {times(8, (i) => (
              <div key={i} className={styles.row}>
                <span className={styles.avatar} />
                <div className={styles.stack}>
                  <Bar width={`${50 + ((i * 13) % 30)}%`} height={14} />
                  <Bar width="35%" />
                  {columns === 2 && <Bar width="90%" />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}

/** A grid of cards: /blog and /spaces */
export function CardsSkeleton({ title, subtitle, pictures = false }: { title: string; subtitle: string; pictures?: boolean }) {
  return (
    <Shell label={title}>
      <Title title={title} subtitle={subtitle} />
      <div className={`${pictures ? styles.pictureCards : styles.cards} ${styles.pulse}`} aria-hidden="true">
        {times(pictures ? 6 : 8, (i) => (
          <div key={i} className={styles.card}>
            {pictures && <span className={styles.picture} />}
            <div className={styles.cardText}>
              <Bar width="40%" />
              <Bar width={`${70 + ((i * 11) % 25)}%`} height={16} />
              <Bar />
              <Bar width="60%" />
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/** A title and paragraphs, with a side column if the page has one: a blog post, paper or model */
export function DetailSkeleton({ label, side = false }: { label: string; side?: boolean }) {
  return (
    <Shell label={label} className={side ? "" : styles.narrow}>
      <div className={styles.pulse} aria-hidden="true">
        <div className={`${styles.stack} ${styles.detailHeader}`}>
          <Bar width={120} />
          <Bar width="75%" height={32} />
          <Bar width="40%" />
        </div>
        <div className={side ? styles.detailLayout : undefined}>
          <div className={styles.stack}>
            {times(10, (i) => (
              <Bar key={i} width={i % 5 === 4 ? "55%" : "100%"} height={14} />
            ))}
          </div>
          {side && (
            <div className={styles.stack}>
              {times(6, (i) => (
                <Bar key={i} width={i % 3 === 0 ? "45%" : "85%"} height={14} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}

/** A chart above a table: /openvals-index */
export function ChartSkeleton({ title }: { title: string }) {
  return (
    <Shell label={title}>
      <Title title={title} />
      <div className={`${styles.stack} ${styles.pulse}`} aria-hidden="true">
        <Bar width="60%" />
        <span className={styles.chart} />
        {times(6, (i) => (
          <Bar key={i} height={40} />
        ))}
      </div>
    </Shell>
  );
}
