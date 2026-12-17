"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "./model.module.css";

type Tab = { id: string; label: string; count?: number; content: ReactNode };

/** Tabs with the actions beside them. Every panel is in the page; only one shows */
export default function ModelTabs({ tabs, actions }: { tabs: Tab[]; actions: ReactNode }) {
  const [active, setActive] = useState(tabs[0].id);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const at = tabs.findIndex((t) => t.id === active);
    const next = tabs[(at + step + tabs.length) % tabs.length].id;
    setActive(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <>
      <div className={styles.tabBar}>
        <div className={styles.tabs} role="tablist" aria-label="Model" onKeyDown={onKeyDown}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={tab.id === active}
              aria-controls={`panel-${tab.id}`}
              tabIndex={tab.id === active ? 0 : -1}
              className={styles.tab}
              onClick={() => setActive(tab.id)}
            >
              {tab.label}
              {tab.count !== undefined && <span className={styles.tabCount}>{tab.count}</span>}
            </button>
          ))}
        </div>
        <div className={styles.actions}>{actions}</div>
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          hidden={tab.id !== active}
        >
          {tab.content}
        </div>
      ))}
    </>
  );
}
