"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { APP_URL, loginUrl, logIn, verifyCode, type LoginResult } from "@/lib/account/appAuth";
import { setProfile, type Profile } from "@/lib/account/accountStore";
import { useAuthHref } from "@/lib/account/authLinks";
import { syncSubscriptions } from "@/lib/account/subscriptions";
import { useSharedLogin } from "@/lib/account/useSharedLogin";
import styles from "./LoginForm.module.css";

/**
 * Email and password (then a code, for accounts with two-step login) against
 * the OpenVals app. On success the profile is remembered in this browser and
 * handed to `onLoggedIn`.
 *
 * With shared login on there is no form: a button opens the workspace's login,
 * which offers Google, GitHub and the rest, and comes back to `returnTo` (a
 * path here; by default the page it is on).
 */
export default function LoginForm({
  submitLabel = "Log in",
  onLoggedIn,
  returnTo,
}: {
  submitLabel?: string;
  returnTo?: () => string;
  onLoggedIn?: (profile: Profile) => void;
}) {
  const atWorkspace = useSharedLogin();
  const signupHref = useAuthHref("/auth/signup");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mfa, setMfa] = useState<{ token: string; email: string } | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = mfa?.email ?? String(data.get("email") ?? "").trim();
    setBusy(true);
    setError(null);
    const result: LoginResult = mfa
      ? await verifyCode(mfa.token, String(data.get("code") ?? "").trim(), email)
      : await logIn(email, String(data.get("password") ?? ""));
    setBusy(false);
    if (result.kind === "error") setError(result.message);
    else if (result.kind === "mfa") setMfa({ token: result.mfaToken, email });
    else {
      setProfile(result.profile, { loggedIn: true });
      void syncSubscriptions(result.profile.email);
      onLoggedIn?.(result.profile);
    }
  };

  if (atWorkspace) {
    return (
      <button
        type="button"
        className={styles.submit}
        onClick={() => {
          const here = window.location.pathname + window.location.search;
          window.location.assign(loginUrl(new URL(returnTo?.() ?? here, window.location.origin).href));
        }}
      >
        {submitLabel}
      </button>
    );
  }

  return (
    // method="post": if JavaScript hasn't loaded, the password must not land in the URL
    <form className={styles.form} onSubmit={onSubmit} method="post">
      {mfa ? (
        <label className={styles.field} key="code">
          <span className={styles.label}>Code from your authenticator app</span>
          <input name="code" required autoFocus inputMode="numeric" autoComplete="one-time-code" className={styles.input} />
        </label>
      ) : (
        <>
          <label className={styles.field}>
            <span className={styles.label}>Email</span>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@company.com"
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Password</span>
            <input name="password" type="password" required autoComplete="current-password" className={styles.input} />
          </label>
        </>
      )}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <button type="submit" className={styles.submit} disabled={busy}>
        {busy && <Loader2 size={16} className={styles.spin} aria-hidden="true" />}
        {busy ? "Checking…" : mfa ? "Verify" : submitLabel}
      </button>

      <p className={styles.links}>
        <a href={`${APP_URL}/auth/forgot-password`} target="_blank" rel="noopener noreferrer">
          Forgot password?
        </a>
        <Link href={signupHref}>Create an account</Link>
      </p>
    </form>
  );
}
