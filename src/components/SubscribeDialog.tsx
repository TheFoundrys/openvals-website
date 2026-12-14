"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Mail, X } from "lucide-react";
import { PAPERS_PREFERENCES_ENABLED, subscribeToBlog, type PaperPreferences } from "@/lib/blogSubscribe";
import { ARXIV_SUBJECTS, OPENVALS_TOPICS } from "@/app/papers/papersTopics";
import styles from "./SubscribeDialog.module.css";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done"; message: string } | { kind: "error"; message: string };

/**
 * A "Subscribe" button that opens a modal form posting to the blog
 * subscriptions API. Name, Email, Company and Role are required in the form;
 * `website` is the hidden spam trap and is always sent empty.
 *
 * `list="papers"` (Daily Papers) adds personal picks: arXiv subjects, OpenVals
 * topics and daily or weekly, once PAPERS_PREFERENCES_ENABLED is on.
 */
export default function SubscribeButton({
  label = "Subscribe",
  className,
  showIcon = false,
  list = "blog",
  author,
}: {
  label?: string;
  className?: string;
  showIcon?: boolean;
  list?: "blog" | "papers" | "author";
  /** With list "author": who to follow */
  author?: string;
}) {
  const personalized = list === "papers" && PAPERS_PREFERENCES_ENABLED;
  const following = list === "author" && Boolean(author);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const ids = useId();

  const open = () => {
    if (status.kind !== "sending") setStatus({ kind: "idle" });
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const field = (key: string) => String(data.get(key) ?? "").trim();
    const preferences: PaperPreferences | undefined = personalized
      ? {
          subjects: data.getAll("subjects").map(String),
          topics: data.getAll("topics").map(String),
          frequency: data.get("frequency") === "weekly" ? "weekly" : "daily",
        }
      : undefined;
    setStatus({ kind: "sending" });
    const result = await subscribeToBlog({
      name: field("name"),
      email: field("email"),
      company: field("company"),
      role: field("role"),
      website: String(data.get("website") ?? ""),
      ...(preferences ? { list: "papers" as const, preferences } : {}),
      ...(following ? { list: "author" as const, author } : {}),
    });
    if (result.ok) {
      form.reset();
      setStatus({ kind: "done", message: result.message });
    } else {
      setStatus({ kind: "error", message: result.message });
    }
  };

  return (
    <>
      <button type="button" className={className ?? styles.trigger} onClick={open}>
        {showIcon && <Mail size={15} aria-hidden="true" />}
        {label}
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={`${ids}-title`}
        // Click on the backdrop (the dialog element itself) closes it
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 id={`${ids}-title`} className={styles.heading}>
              {following
                ? `Follow ${author}`
                : personalized
                  ? "Subscribe to Daily Papers"
                  : "Subscribe to the OpenVals blog"}
            </h2>
            <button type="button" className={styles.closeBtn} onClick={close} aria-label="Close">
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          {status.kind === "done" ? (
            <div className={styles.doneBox} role="status">
              <CheckCircle2 size={28} className={styles.doneIcon} aria-hidden="true" />
              <p className={styles.doneText}>{status.message}</p>
              <p className={styles.note}>Every email has an unsubscribe link.</p>
              <button type="button" className={styles.submitBtn} onClick={close}>
                Done
              </button>
            </div>
          ) : (
            <form className={styles.form} onSubmit={onSubmit}>
              <p className={styles.intro}>
                {following
                  ? `Get an email when ${author} posts a new paper on arXiv.`
                  : personalized
                  ? "Get the arXiv papers you care about by email. Pick subjects and topics, or leave them empty for all of them."
                  : "Get new OpenVals blog posts on AI assurance, validation and security by email."}
              </p>

              <div className={styles.row}>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>
                    Name<span className={styles.req} aria-hidden="true">*</span>
                  </span>
                  <input name="name" required maxLength={120} autoComplete="name" className={styles.input} />
                </label>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>
                    Email<span className={styles.req} aria-hidden="true">*</span>
                  </span>
                  <input name="email" type="email" required autoComplete="email" className={styles.input} />
                </label>
              </div>

              <div className={styles.row}>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>
                    Company<span className={styles.req} aria-hidden="true">*</span>
                  </span>
                  <input name="company" required maxLength={160} autoComplete="organization" className={styles.input} />
                </label>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>
                    Role<span className={styles.req} aria-hidden="true">*</span>
                  </span>
                  <input name="role" required maxLength={120} autoComplete="organization-title" className={styles.input} />
                </label>
              </div>

              {personalized && (
                <>
                  <fieldset className={styles.choiceGroup}>
                    <legend className={styles.fieldLabel}>arXiv subjects</legend>
                    <div className={styles.choices}>
                      {ARXIV_SUBJECTS.map((s) => (
                        <label key={s.code} className={styles.choice}>
                          <input type="checkbox" name="subjects" value={s.code} className={styles.choiceInput} />
                          <span>
                            {s.name} <span className={styles.choiceCode}>({s.code})</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className={styles.choiceGroup}>
                    <legend className={styles.fieldLabel}>OpenVals topics</legend>
                    <div className={styles.choices}>
                      {OPENVALS_TOPICS.map((t) => (
                        <label key={t.label} className={styles.choice}>
                          <input type="checkbox" name="topics" value={t.label} className={styles.choiceInput} />
                          <span>{t.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className={styles.choiceGroup}>
                    <legend className={styles.fieldLabel}>How often</legend>
                    <div className={styles.choicesInline}>
                      <label className={styles.choice}>
                        <input type="radio" name="frequency" value="daily" defaultChecked className={styles.choiceInput} />
                        <span>Daily, with each arXiv listing</span>
                      </label>
                      <label className={styles.choice}>
                        <input type="radio" name="frequency" value="weekly" className={styles.choiceInput} />
                        <span>Weekly digest</span>
                      </label>
                    </div>
                  </fieldset>
                </>
              )}

              {/* Spam trap: hidden from people, always sent empty */}
              <input
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                defaultValue=""
                className={styles.trap}
              />

              {status.kind === "error" && (
                <p className={styles.errorText} role="alert">
                  {status.message}
                </p>
              )}

              <button type="submit" className={styles.submitBtn} disabled={status.kind === "sending"}>
                {status.kind === "sending" ? (
                  <>
                    <Loader2 size={16} className={styles.spin} aria-hidden="true" /> {following ? "Following…" : "Subscribing…"}
                  </>
                ) : (
                  following ? "Follow" : "Subscribe"
                )}
              </button>
              <p className={styles.note}>Unsubscribe any time from the link in each email.</p>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
