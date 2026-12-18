import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import styles from "./FounderLinks.module.css";

/** `invert`: a black logo, turned white in the dark theme */
const FOUNDER_LINKS = [
  { name: "LinkedIn", href: "https://www.linkedin.com/in/vishwanathakuthota/", logo: "/logos/linkedin.svg" },
  { name: "X (Twitter)", href: "https://x.com/Vishakuthota" },
  { name: "GitHub", href: "https://github.com/vishwanathakuthota", logo: "/logos/github.svg", invert: true },
  {
    name: "ResearchGate",
    href: "https://www.researchgate.net/profile/Vishwanath-Akuthota",
    logo: "/logos/researchgate.png",
    invert: true,
  },
  {
    name: "Google Scholar",
    href: "https://scholar.google.com/citations?user=RBRXfMkAAAAJ&hl=en",
    logo: "/logos/google-scholar.svg",
  },
];

/** The founder's profiles, on /about and /vishwanathakuthota. `children` go last in the row */
export default function FounderLinks({ children }: { children?: ReactNode }) {
  return (
    <div className={styles.links}>
      {FOUNDER_LINKS.map(({ name, href, logo, invert }) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {logo && <img src={logo} alt="" className={invert ? styles.invert : undefined} />}
          {name}
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      ))}
      {children}
    </div>
  );
}
