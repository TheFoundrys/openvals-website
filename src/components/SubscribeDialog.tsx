"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Mail, X } from "lucide-react";
import { subscribeToBlog } from "@/lib/blogSubscribe";
import styles from "./SubscribeDialog.module.css";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done"; message: string } | { kind: "error"; message: string };

/**
 * A "Subscribe" button that opens a modal form posting to the blog
 * subscriptions API. Name, Email, Company and Role are required in the form;
 * `website` is the hidden spam trap and is always sent empty.
 */
export default function SubscribeButton({
  label = "Subscribe",
  className,
  showIcon = false,
}: {
  label?: string;
  className?: string;
  showIcon?: boolean;
}) {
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
    setStatus({ kind: "sending" });
    const result = await subscribeToBlog({
      name: field("name"),
      email: field("email"),
      company: field("company"),
      role: field("role"),
      website: String(data.get("website") ?? ""),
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
              Subscribe to OpenVals papers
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
                Get new research notes and briefs on AI assurance, validation and security by email.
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
                    <Loader2 size={16} className={styles.spin} aria-hidden="true" /> Subscribing…
                  </>
                ) : (
                  "Subscribe"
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
