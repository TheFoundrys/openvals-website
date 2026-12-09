"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Check } from "lucide-react";
import styles from "./DocsProductSwitcher.module.css";

interface DocsProductSwitcherProps {
  currentSuite: "openvals" | "aixlence";
  className?: string;
}

// Same names and descriptions as the Docs menu in the site header.
const SUITES = [
  {
    id: "openvals" as const,
    name: "OpenVals Docs",
    href: "/openvals-docs",
    description: "AI evaluation, DRS & benchmarking",
  },
  {
    id: "aixlence" as const,
    name: "AIxLence Docs",
    href: "/aixlence-docs",
    description: "Readiness diagnostics & roadmap",
  },
];

export default function DocsProductSwitcher({
  currentSuite,
  className = "",
}: DocsProductSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentProduct = SUITES.find((s) => s.id === currentSuite) || SUITES[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className={`${styles.switcher} ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={`${styles.trigger} ${isOpen ? styles.triggerOpen : ""}`}
      >
        <span>{currentProduct.name}</span>
        <ChevronDown size={14} className={styles.chevron} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            className={styles.menu}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.15 }}
          >
            <div className={styles.menuLabel}>Documentation</div>
            {SUITES.map((suite) => {
              const isActive = suite.id === currentSuite;
              return (
                <Link
                  key={suite.id}
                  href={suite.href}
                  role="menuitem"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className={`${styles.item} ${isActive ? styles.itemActive : ""}`}
                >
                  <div className={styles.itemRow}>
                    <span className={styles.itemName}>{suite.name}</span>
                    {isActive && <Check size={14} strokeWidth={2.4} className={styles.check} aria-hidden="true" />}
                  </div>
                  <div className={styles.itemDesc}>{suite.description}</div>
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
