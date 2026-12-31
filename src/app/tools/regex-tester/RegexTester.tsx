"use client";

import { useEffect, useState } from "react";
import styles from "../toolPage.module.css";

type Match = { index: number; text: string; groups: Array<string | null> };
type Outcome = { matches: Match[]; more: boolean } | { error: string };

const FLAGS = [
  { flag: "i", label: "Ignore case" },
  { flag: "m", label: "^ and $ match each line" },
  { flag: "s", label: "Dot matches new lines" },
];
const LIMIT = 500;
const TIME_LIMIT_MS = 1500;

/** Runs in a worker: some expressions never finish, and that would freeze the page */
const WORKER = `onmessage = ({ data }) => {
  try {
    const matches = [];
    let more = false;
    for (const m of data.text.matchAll(new RegExp(data.pattern, data.flags))) {
      if (matches.length === ${LIMIT}) { more = true; break; }
      matches.push({ index: m.index, text: m[0], groups: m.slice(1).map((g) => g ?? null) });
    }
    postMessage({ matches, more });
  } catch (error) {
    postMessage({ error: error.message });
  }
}`;

function run(pattern: string, flags: string, text: string, done: (outcome: Outcome) => void): () => void {
  const url = URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" }));
  const worker = new Worker(url);
  const stop = () => {
    clearTimeout(timer);
    worker.terminate();
    URL.revokeObjectURL(url);
  };
  const finish = (outcome: Outcome) => {
    stop();
    done(outcome);
  };
  const timer = setTimeout(() => finish({ error: "This expression takes too long on this text." }), TIME_LIMIT_MS);
  worker.onmessage = ({ data }: MessageEvent<Outcome>) => finish(data);
  worker.onerror = () => finish({ error: "The expression couldn’t be run." });
  worker.postMessage({ pattern, flags, text });
  return stop;
}

export default function RegexTester() {
  const [pattern, setPattern] = useState("\\b[\\w.]+@[\\w.]+\\.\\w+\\b");
  const [flags, setFlags] = useState("");
  const [text, setText] = useState("Write to hello@example.com or support@example.org.");
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  useEffect(() => {
    if (!pattern) {
      setOutcome(null);
      return;
    }
    let stop: (() => void) | undefined;
    // Wait until typing pauses
    const timer = setTimeout(() => {
      stop = run(pattern, `g${flags}`, text, setOutcome);
    }, 200);
    return () => {
      clearTimeout(timer);
      stop?.();
    };
  }, [pattern, flags, text]);

  const matches = outcome && "matches" in outcome ? outcome.matches : [];

  return (
    <div className={styles.tool}>
      <label className={styles.field}>
        Regular expression
        <input
          value={pattern}
          onChange={(event) => setPattern(event.target.value)}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
        />
      </label>
      <div className={styles.actions}>
        {FLAGS.map(({ flag, label }) => (
          <label key={flag} className={styles.check}>
            <input
              type="checkbox"
              checked={flags.includes(flag)}
              onChange={(event) => setFlags(event.target.checked ? flags + flag : flags.replace(flag, ""))}
            />
            {label}
          </label>
        ))}
      </div>
      <label className={styles.field}>
        Text
        <textarea className={styles.area} rows={8} value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} />
      </label>

      <p role="status" className={outcome && "error" in outcome ? styles.error : styles.hint}>
        {outcome === null
          ? ""
          : "error" in outcome
            ? outcome.error
            : outcome.more
              ? `First ${LIMIT} matches`
              : `${matches.length} ${matches.length === 1 ? "match" : "matches"}`}
      </p>
      {matches.length > 0 && (
        <ol className={styles.matches}>
          {matches.map((match, i) => (
            <li key={i}>
              <code>{match.text || "(empty)"}</code>
              <span>
                Position {match.index}
                {match.groups.map((group, n) => ` · Group ${n + 1}: ${group ?? "none"}`).join("")}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
