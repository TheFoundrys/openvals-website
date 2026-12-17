"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./aixlence.module.css";

const VIEWS = [
  { id: "assessment", name: "Assessment", text: "Rate each statement from 1 to 5 and add your evidence." },
  { id: "pillar-summary", name: "Pillar summary", text: "Your score, target and gap for every pillar." },
  { id: "roadmap", name: "Roadmap", text: "What to fix first, and when." },
  { id: "investment-simulator", name: "Investment simulator", text: "Compare returns today with returns at your target score." },
  { id: "service-mapping", name: "Service mapping", text: "The service that closes each gap." },
  { id: "executive-dashboard", name: "Executive dashboard", text: "Scores, gaps and next actions on one page." },
];

/** Screens of the product, one at a time */
export default function AIxlenceWorkspaceTour() {
  const [view, setView] = useState(VIEWS[0]);

  return (
    <div className={styles.tour}>
      <div className={styles.screen}>
        <Image
          key={view.id}
          src={`/aixlence/screenshots/${view.id}.webp`}
          alt={`The ${view.name.toLowerCase()} screen in AIxLence`}
          fill
          sizes="(min-width: 900px) 56vw, 100vw"
          priority
        />
      </div>
      <p className={styles.caption} aria-live="polite">
        <strong>{view.name}</strong> {view.text}
      </p>
      <div className={styles.tabs} role="group" aria-label="Product screens">
        {VIEWS.map((v) => (
          <button key={v.id} type="button" className={styles.tab} aria-pressed={v === view} onClick={() => setView(v)}>
            {v.name}
          </button>
        ))}
      </div>
    </div>
  );
}
