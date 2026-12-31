"use client";

import type { MouseEvent, ReactNode } from "react";

/** One listener for every "Copy" button in the sheet, which is ready-made HTML */
export default function CopyCode({ className, children }: { className: string; children: ReactNode }) {
  const copy = async (event: MouseEvent) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("button[data-copy]");
    const block = button?.parentElement;
    if (!button || !block) return;
    let text = block.querySelector("code")?.textContent?.trimEnd() ?? "";
    // "$ git init" is typed as "git init"
    if (block.dataset.shell) text = text.replace(/^\$ /gm, "");
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied";
    } catch {
      button.textContent = "Couldn’t copy";
    }
    setTimeout(() => (button.textContent = "Copy"), 2000);
  };

  return (
    <div className={className} onClick={copy}>
      {children}
    </div>
  );
}
