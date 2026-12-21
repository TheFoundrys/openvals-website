"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, Loader2, Mail, Newspaper, UserPlus, X } from "lucide-react";
import { isComplete, type Profile } from "@/lib/account/accountStore";
import { logOut } from "@/lib/account/sharedLogin";
import { readPreferences } from "@/lib/account/papersApi";
import { subscribeAs, subscriptionKey, unsubscribeAs, type Target } from "@/lib/account/subscriptions";
import { useAccount } from "@/lib/account/useAccount";
import LoginForm from "./LoginForm";
import type { PaperPreferences } from "@/lib/blogSubscribe";
import PaperPicks, { readPicks } from "./PaperPicks";
import styles from "./SubscribeDialog.module.css";

/** What the dialog shows: log in, the form (details and picks), or the result */
type View = "login" | "form" | "done";

/**
 * A Subscribe (or Follow) button for the blog, Daily Papers (`list="papers"`)
 * or one author's new papers (`list="author"`).
 *
 * Logged in, it is one click: it subscribes at once and turns into
 * "Subscribed". Logged out, it opens a dialog to log in, or to fill in the form
 * once; either way the person is remembered for the next click. Daily Papers
 * starts with every paper, daily; clicking "Subscribed" opens the picks.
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
  list?: Target["list"];
  /** With list "author": who to follow */
  author?: string;
}) {
  const key = subscriptionKey({ list, author });
  const personalized = key === "papers";
  const following = key.startsWith("author:");

  const account = useAccount();
  const profile = account?.profile ?? null;
  const ready = profile !== null && isComplete(profile);
  const subscribed = account?.subscriptions.includes(key) ?? false;

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<View>("login");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  /** Picks saved earlier, once the account has been asked */
  const [saved, setSaved] = useState<PaperPreferences | null>(null);
  const ids = useId();

  const show = (next: View) => {
    setView(next);
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  /** The form, with the picks saved earlier already ticked when they can be read */
  const showForm = async () => {
    show("form");
    if (personalized && account?.loggedIn) setSaved((await readPreferences(account.profile.email)) ?? null);
  };

  const unsubscribe = async () => {
    if (!profile) return;
    setSending(true);
    setError(null);
    const result = await unsubscribeAs(profile, { list, author });
    setSending(false);
    if (result?.ok) close();
    else setError(result?.message ?? "Please log out and log in again to change this, or use the link in any email.");
  };

  /** Subscribes; on failure the dialog opens on the form with the reason */
  const submit = async (as: Profile, options?: Parameters<typeof subscribeAs>[2]) => {
    setSending(true);
    setError(null);
    const result = await subscribeAs(as, { list, author }, options);
    setSending(false);
    if (result.ok) {
      setMessage(result.message);
      return true;
    }
    setError(result.message);
    show("form");
    return false;
  };

  const onTrigger = () => {
    if (sending) return;
    setError(null);
    if (!profile) show("login");
    else if (subscribed && !personalized) {
      setMessage(following ? `You’re following ${author}.` : "You’re subscribed to the OpenVals blog.");
      show("done");
    } else if (subscribed || !ready) void showForm();
    else void submit(profile);
  };

  const onLoggedIn = async (as: Profile) => {
    if (!isComplete(as)) setView("form");
    else if (await submit(as)) setView("done");
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    // Fields already known from the profile aren't in the form
    const field = (name: keyof Profile) => String(data.get(name) ?? profile?.[name] ?? "").trim();
    const as: Profile = { name: field("name"), email: field("email"), company: field("company"), role: field("role") };
    const done = await submit(as, {
      website: String(data.get("website") ?? ""),
      ...(personalized ? { preferences: readPicks(data) } : {}),
    });
    if (done) setView("done");
  };

  const Icon = following ? UserPlus : personalized ? Newspaper : Mail;
  const title = following ? `Follow ${author}` : personalized ? "Daily Papers in your inbox" : "Subscribe to the OpenVals blog";
  const intro = following
    ? `An email whenever ${author} posts a new paper on arXiv. Nothing else.`
    : personalized
      ? "The arXiv papers you care about, by email. Choose subjects and topics, or leave them empty to get all of them."
      : "New OpenVals posts on AI assurance, validation and security, straight to your inbox.";
  const action = following ? "Follow" : "Subscribe";

  return (
    <>
      <button
        type="button"
        className={className ?? styles.trigger}
        onClick={onTrigger}
        aria-busy={sending}
        aria-label={following ? (subscribed ? `Following ${author}` : `Follow ${author}`) : undefined}
        data-subscribed={subscribed || undefined}
      >
        {sending ? (
          <Loader2 size={15} className={styles.spin} aria-hidden="true" />
        ) : subscribed ? (
          <Check size={15} aria-hidden="true" />
        ) : (
          showIcon && <Mail size={15} aria-hidden="true" />
        )}
        {subscribed ? (following ? "Following" : "Subscribed") : label}
      </button>
      {/* One click gives no other feedback to a screen reader */}
      <span className={styles.srOnly} role="status">
        {view !== "done" && subscribed ? message : ""}
      </span>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={`${ids}-title`}
        aria-describedby={`${ids}-intro`}
        onClose={() => setView("login")}
        // Click on the backdrop (the dialog element itself) closes it
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className={styles.panel}>
          {/* ── Header: icon, title, what you get ── */}
          <header className={styles.panelHead}>
            <span className={styles.headIcon} aria-hidden="true">
              <Icon size={20} strokeWidth={1.75} />
            </span>
            <div className={styles.headText}>
              <h2 id={`${ids}-title`} className={styles.heading}>
                {title}
              </h2>
              <p id={`${ids}-intro`} className={styles.intro}>
                {intro}
              </p>
            </div>
            <button type="button" className={styles.closeBtn} onClick={close} aria-label="Close">
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          {view === "login" && (
            <div className={styles.body}>
              <p className={styles.lead}>Log in once, then subscribe and follow authors with one click.</p>
              <LoginForm submitLabel={`Log in and ${action.toLowerCase()}`} onLoggedIn={onLoggedIn} />
              <p className={styles.or}>or</p>
              <button type="button" className={styles.secondaryBtn} onClick={() => setView("form")}>
                Continue without an account
              </button>
            </div>
          )}

          {view === "done" && (
            <div className={styles.doneBox} role="status">
              <span className={styles.doneIcon} aria-hidden="true">
                <Check size={26} strokeWidth={2.5} />
              </span>
              <p className={styles.doneText}>{message}</p>
              {profile && <SignedInAs email={profile.email} onSignOut={close} />}
              <p className={styles.note}>Every email has an unsubscribe link.</p>
              <button type="button" className={styles.submitBtn} onClick={close}>
                Done
              </button>
              {following && subscribed && account?.loggedIn && (
                <button type="button" className={styles.secondaryBtn} onClick={unsubscribe} disabled={sending}>
                  {sending ? "Saving…" : "Unfollow"}
                </button>
              )}
              {error && (
                <p className={styles.errorText} role="alert">
                  {error}
                </p>
              )}
              {personalized && (
                <button type="button" className={styles.secondaryBtn} onClick={() => void showForm()}>
                  Choose subjects and topics
                </button>
              )}
            </div>
          )}

          {view === "form" && (
            <form className={styles.form} onSubmit={onSubmit}>
              <div className={styles.body}>
                {/* ── About you: only what isn't known yet ── */}
                {profile && <SignedInAs email={profile.email} onSignOut={() => setView("login")} />}
                {!ready && (
                  <section className={styles.section} aria-labelledby={`${ids}-you`}>
                    <h3 id={`${ids}-you`} className={styles.sectionTitle}>
                      About you
                    </h3>
                    <AboutYou known={profile} />
                  </section>
                )}

                {personalized && (
                  <section className={styles.section} aria-labelledby={`${ids}-picks`}>
                    <h3 id={`${ids}-picks`} className={styles.sectionTitle}>
                      Your picks
                    </h3>
                    {subscribed && <p className={styles.lead}>Saving replaces your earlier picks.</p>}
                    {/* A new key applies the saved picks once they arrive */}
                    <PaperPicks key={JSON.stringify(saved)} saved={saved} />
                  </section>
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
              </div>

              {/* ── Footer: stays in view while the form scrolls ── */}
              <div className={styles.footer}>
                {error && (
                  <p className={styles.errorText} role="alert">
                    {error}
                  </p>
                )}
                <button type="submit" className={styles.submitBtn} disabled={sending}>
                  {sending ? (
                    <>
                      <Loader2 size={16} className={styles.spin} aria-hidden="true" /> Saving…
                    </>
                  ) : (
                    <>
                      {subscribed ? "Save picks" : following ? `Follow ${author}` : "Subscribe"}
                      <ArrowRight size={16} aria-hidden="true" />
                    </>
                  )}
                </button>
                {personalized && subscribed && account?.loggedIn ? (
                  <button type="button" className={styles.linkBtn} onClick={unsubscribe} disabled={sending}>
                    Stop Daily Papers emails
                  </button>
                ) : (
                  <p className={styles.note}>Unsubscribe any time from the link in each email.</p>
                )}
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}

function SignedInAs({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [failed, setFailed] = useState(false);
  return (
    <p className={styles.signedIn}>
      <span>
        Emails go to <strong>{email}</strong>
      </span>
      <button
        type="button"
        className={styles.linkBtn}
        onClick={async () => {
          if (await logOut()) onSignOut();
          else setFailed(true);
        }}
      >
        {failed ? "Couldn’t log out. Try again" : "Not you?"}
      </button>
    </p>
  );
}

const DETAILS = [
  { name: "email", label: "Work email", type: "email", autoComplete: "email", placeholder: "you@company.com", maxLength: 254 },
  { name: "name", label: "Name", type: "text", autoComplete: "name", placeholder: "Ada Lovelace", maxLength: 120 },
  { name: "company", label: "Company", type: "text", autoComplete: "organization", placeholder: "Acme AI", maxLength: 160 },
  { name: "role", label: "Role", type: "text", autoComplete: "organization-title", placeholder: "ML engineer", maxLength: 120 },
] as const;

/** The details the subscriptions API needs, leaving out those already known */
function AboutYou({ known }: { known: Profile | null }) {
  return (
    <div className={styles.row}>
      {DETAILS.filter((d) => !known?.[d.name]).map(({ label, ...input }) => (
        <label key={input.name} className={styles.field}>
          <span className={styles.fieldLabel}>{label}</span>
          <input {...input} required className={styles.input} />
        </label>
      ))}
    </div>
  );
}
