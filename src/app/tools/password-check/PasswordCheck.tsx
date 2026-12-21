"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import tools from "../tools.module.css";
import styles from "../toolPage.module.css";

type Result = { state: "idle" | "checking" | "safe" | "failed" } | { state: "found"; times: number };

/**
 * How often a password appears in Have I Been Pwned's list of leaked ones.
 * The password stays in the browser: only the first 5 of the 40 characters of
 * its SHA-1 hash are sent, and the answer covers every password that shares them.
 */
async function timesLeaked(password: string): Promise<number> {
  const bytes = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(password));
  const hash = Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
  const response = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, {
    headers: { "Add-Padding": "true" },
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const line = (await response.text()).split(/\r?\n/).find((row) => row.startsWith(`${hash.slice(5)}:`));
  return Number(line?.split(":")[1] ?? 0);
}

export default function PasswordCheck() {
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [result, setResult] = useState<Result>({ state: "idle" });

  async function check(event: FormEvent) {
    event.preventDefault();
    if (!password || result.state === "checking") return;
    setResult({ state: "checking" });
    try {
      const times = await timesLeaked(password);
      setResult(times > 0 ? { state: "found", times } : { state: "safe" });
    } catch {
      setResult({ state: "failed" });
    }
  }

  return (
    <>
      <form className={tools.search} onSubmit={check}>
        <input
          type={shown ? "text" : "password"}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (result.state !== "checking") setResult({ state: "idle" });
          }}
          readOnly={result.state === "checking"}
          placeholder="Type a password"
          aria-label="Password to check"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={256}
        />
        <button
          type="button"
          className={styles.reveal}
          onClick={() => setShown((value) => !value)}
          aria-label={shown ? "Hide password" : "Show password"}
        >
          {shown ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
        </button>
        <button type="submit" disabled={!password || result.state === "checking"}>
          {result.state === "checking" ? "Checking…" : "Check"}
        </button>
      </form>

      <div role="status">
        {result.state === "found" && (
          <div className={`${styles.result} ${styles.bad}`}>
            <h2>This password has been leaked</h2>
            <p>
              It appears {result.times.toLocaleString("en-US")} {result.times === 1 ? "time" : "times"} in known data
              breaches. Stop using it, and change it wherever you have used it.
            </p>
          </div>
        )}
        {result.state === "safe" && (
          <div className={styles.result}>
            <h2>Not found in known leaks</h2>
            <p>That doesn&apos;t make it a strong password. Use a long one, and a different one for every account.</p>
          </div>
        )}
        {result.state === "failed" && (
          <div className={styles.result}>
            <h2>The check didn&apos;t work</h2>
            <p>Have I Been Pwned didn&apos;t answer. Please try again soon.</p>
          </div>
        )}
      </div>
    </>
  );
}
