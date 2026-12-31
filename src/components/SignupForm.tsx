"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { MIN_PASSWORD, SIGNUP_URL, signUp } from "@/lib/account/appAuth";
import { setProfile } from "@/lib/account/accountStore";
import { syncSubscriptions } from "@/lib/account/subscriptions";
import styles from "./LoginForm.module.css";

/**
 * Creates an OpenVals account and workspace, and logs the person in here.
 * Google and GitHub sign-up need the workspace's own page.
 */
export default function SignupForm({ onSignedUp }: { onSignedUp?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const details = {
      name: text("name"),
      email: text("email"),
      organization: text("organization"),
      password: String(data.get("password") ?? ""),
    };
    if (!details.name || !details.organization) {
      setError("Please enter your name and organization.");
      return;
    }
    setBusy(true);
    setError(null);
    const result = await signUp(details);
    setBusy(false);
    if (result.kind === "error") {
      setError(result.message);
      return;
    }
    setProfile(result.profile, { loggedIn: true });
    void syncSubscriptions(result.profile.email);
    onSignedUp?.();
  };

  return (
    // method="post": if JavaScript hasn't loaded, the password must not land in the URL
    <form className={styles.form} onSubmit={onSubmit} method="post">
      <label className={styles.field}>
        <span className={styles.label}>Full name</span>
        <input name="name" required autoComplete="name" className={styles.input} />
      </label>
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
        <span className={styles.label}>Organization</span>
        <input
          name="organization"
          required
          autoComplete="organization"
          placeholder="Your workspace name"
          className={styles.input}
        />
      </label>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="signup-password">
          Password
        </label>
        <div className={styles.passwordBox}>
          <input
            id="signup-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={MIN_PASSWORD}
            autoComplete="new-password"
            aria-describedby="signup-password-hint"
            className={styles.input}
          />
          <button
            type="button"
            className={styles.reveal}
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
        <span id="signup-password-hint" className={styles.hint}>
          At least {MIN_PASSWORD} characters
        </span>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <button type="submit" className={styles.submit} disabled={busy}>
        {busy && <Loader2 size={16} className={styles.spin} aria-hidden="true" />}
        {busy ? "Creating your account…" : "Create account"}
      </button>

      <p className={styles.hint}>
        By signing up, you agree to the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <a href={SIGNUP_URL} target="_blank" rel="noopener noreferrer" className={styles.other}>
        Sign up with Google or GitHub
      </a>
    </form>
  );
}
