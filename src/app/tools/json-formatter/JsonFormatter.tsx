"use client";

import { useState } from "react";
import { formatJson } from "@/lib/tools/json";
import CopyButton from "../CopyButton";
import styles from "../toolPage.module.css";

export default function JsonFormatter() {
  const [source, setSource] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function run(indent: number) {
    try {
      setSource(formatJson(source, indent));
      setMessage({ ok: true, text: "Valid JSON" });
    } catch (error) {
      setMessage({ ok: false, text: error instanceof Error ? error.message : "This isn’t valid JSON." });
    }
  }

  return (
    <div className={styles.tool}>
      <textarea
        className={styles.area}
        rows={18}
        value={source}
        onChange={(event) => {
          setSource(event.target.value);
          setMessage(null);
        }}
        placeholder='{"paste":"your JSON here"}'
        aria-label="JSON"
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
      />
      <div className={styles.actions}>
        <button type="button" className={styles.button} onClick={() => run(2)} disabled={!source.trim()}>
          Format
        </button>
        <button type="button" className={styles.quiet} onClick={() => run(0)} disabled={!source.trim()}>
          Make compact
        </button>
        <CopyButton text={source} />
        <p role="status" className={message && !message.ok ? styles.error : styles.hint}>
          {message?.text}
        </p>
      </div>
    </div>
  );
}
