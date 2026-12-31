"use client";

import { useEffect, useState } from "react";
import styles from "./toolPage.module.css";

export default function CopyButton({ text, label = "Copy", describedAs }: { text: string; label?: string; describedAs?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => setState("copied"),
      () => setState("failed"),
    );

  return (
    <button type="button" className={styles.quiet} onClick={copy} disabled={!text} aria-label={state === "idle" ? describedAs : undefined}>
      {state === "copied" ? "Copied" : state === "failed" ? "Couldn’t copy" : label}
    </button>
  );
}
