"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import styles from "./model.module.css";

export default function CopyName({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(name);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <button type="button" className={styles.copyBtn} onClick={copy} aria-label={copied ? "Copied" : "Copy model name"}>
      {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
    </button>
  );
}
