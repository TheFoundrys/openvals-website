"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChevronDown, Newspaper, Wrench } from "lucide-react";
import { GITHUB_REPO_URL } from "@/lib/githubRepo";
import { GithubIcon, LinkedinIcon, SlackIcon } from "./BrandIcons";
import { useDropdown } from "./useDropdown";
import ui from "./ui.module.css";
import styles from "./AccountMenu.module.css";

export const READ_LINKS = [
  { name: "Daily Papers", href: "/papers", Icon: Newspaper },
  { name: "Research & Blog", href: "/blog", Icon: BookOpen },
  { name: "Tools", href: "/tools", Icon: Wrench },
];

/** Places outside the app where people can follow or talk to us */
export const COMMUNITY_LINKS = [
  // /community redirects to the Slack channel (next.config.ts)
  { name: "Slack", href: "/community", Icon: SlackIcon },
  // The company behind OpenVals; OpenVals has no LinkedIn page of its own
  { name: "LinkedIn", href: "https://www.linkedin.com/company/drpinnacle", Icon: LinkedinIcon },
  { name: "GitHub", href: GITHUB_REPO_URL, Icon: GithubIcon },
];

/** The header's small "More" menu, as on huggingface.co */
export default function MoreMenu() {
  const { open, setOpen, rootRef, buttonRef } = useDropdown();
  const pathname = usePathname();
  const isHere = (href: string) => Boolean(pathname?.startsWith(href));
  const close = () => setOpen(false);

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={buttonRef}
        type="button"
        className={`${ui.navIconLink} ${READ_LINKS.some((l) => isHere(l.href)) ? ui.navIconLinkActive : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        More <ChevronDown size={14} aria-hidden="true" className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`} />
      </button>

      {open && (
        <div className={`${styles.menu} ${styles.menuSmall}`}>
          <span className={styles.groupLabel}>Explore</span>
          {READ_LINKS.map(({ name, href, Icon }) => (
            <Link
              key={name}
              href={href}
              className={styles.item}
              onClick={close}
              aria-current={isHere(href) ? "page" : undefined}
            >
              <Icon size={16} aria-hidden="true" /> {name}
            </Link>
          ))}

          <div className={styles.group}>
            <span className={styles.groupLabel}>Community</span>
            {COMMUNITY_LINKS.map(({ name, href, Icon }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={styles.item} onClick={close}>
                <Icon size={16} /> {name}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
