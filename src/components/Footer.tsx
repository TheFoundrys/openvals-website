"use client";

import Link from "next/link";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import styles from "./Footer.module.css";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/models", label: "Models" },
      { href: "/datasets", label: "Datasets" },
      { href: "/papers", label: "Daily Papers" },
      { href: "/openvals-index", label: "OpenVals Index" },
    ],
  },
  {
    title: "Products",
    links: [
      { href: "/aixlence", label: "AIxLence" },
      { href: "/openlxm", label: "OpenLxM" },
      { href: "/redshield", label: "RedShield" },
      { href: "/docs", label: "Docs" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/blog", label: "Blog" },
      { href: "/book-a-demo", label: "Book a demo" },
      { href: "/contact", label: "Contact us" },
    ],
  },
] as const;

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.main}>
          <div className={styles.brand}>
            <Logo size="sm" font="serif" className={styles.logo} />
            <p className={styles.tagline}>The Trust Layer for AI</p>
          </div>

          <nav className={styles.columns} aria-label="Footer">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className={styles.columnTitle} id={`footer-${column.title}`}>
                  {column.title}
                </p>
                <ul className={styles.links} aria-labelledby={`footer-${column.title}`}>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={styles.link}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className={styles.bottom}>
          <p className={styles.copyright}>&copy; 2026 OpenVals. All rights reserved.</p>
          <div className={styles.legal}>
            <Link href="/privacy" className={styles.link}>
              Privacy Policy
            </Link>
            <Link href="/terms" className={styles.link}>
              Terms of Use
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
