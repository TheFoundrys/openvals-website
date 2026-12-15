"use client";

import { useRef, type PointerEvent } from "react";
import Image from "next/image";
import styles from "./ui.module.css";

/** The dashboard screenshot: it turns in 3D to face the mouse, whichever side that is on */
export default function HeroDashboardPreview() {
  const frameRef = useRef<HTMLDivElement>(null);

  // Mouse position over the frame, from -1 (left, top) to 1 (right, bottom), for the
  // styles to turn into a tilt. Measured on the frame, which itself never moves.
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const frame = frameRef.current;
    if (!frame || e.pointerType === "touch") return;
    const box = frame.getBoundingClientRect();
    const position = (at: number, start: number, size: number) =>
      Math.max(-1, Math.min(1, ((at - start) / size) * 2 - 1)).toFixed(3);
    frame.style.setProperty("--mouse-x", position(e.clientX, box.left, box.width));
    frame.style.setProperty("--mouse-y", position(e.clientY, box.top, box.height));
  };

  return (
    <div ref={frameRef} className={styles.heroDashboardFrame} onPointerMove={onPointerMove}>
      <div className={styles.heroDashboardGlow} aria-hidden="true" />
      <div className={styles.heroDashboardShot}>
        <Image
          src="/marketing/command-center-preview.webp"
          alt="OpenVals Command Center: live agent, provider and readiness metrics, platform capabilities, token throughput and agent fleet analytics"
          width={2000}
          height={1358}
          className={styles.heroDashboardImage}
          priority
          sizes="(min-width: 1024px) 52vw, 100vw"
        />
        <p className={styles.heroDashboardCaption}>
          <strong>Command Center</strong>
          <span>Agents, models and risk in one view</span>
        </p>
      </div>
    </div>
  );
}
