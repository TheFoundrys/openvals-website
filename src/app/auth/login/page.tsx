"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import LoginForm from "@/components/LoginForm";
import SubscribeButton from "@/components/SubscribeDialog";
import ThemeToggle from "@/components/ThemeToggle";
import { WORKSPACE_URL } from "@/lib/account/appAuth";
import { logOut } from "@/lib/account/sharedLogin";
import { useAccount } from "@/lib/account/useAccount";
import styles from "../auth.module.css";

/** ?next=: the page Log In was clicked on. Only pages of this site, never the login itself */
function nextPage(): string {
  const fallback = "/papers";
  try {
    const url = new URL(new URLSearchParams(window.location.search).get("next") || fallback, window.location.origin);
    if (url.origin !== window.location.origin || url.pathname.startsWith("/auth")) return fallback;
    return url.pathname + url.search;
  } catch {
    return fallback;
  }
}

/**
 * Log in here, for one-click subscribing and following. With shared login on
 * (appAuth) this also logs in to the workspace; otherwise it may ask again.
 */
export default function LoginPage() {
  const account = useAccount();
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  return (
    <div className={styles.authPage}>
      <div className={styles.authTop}>
        <Logo size="sm" font="serif" />
        <ThemeToggle />
      </div>

      <main className={styles.authMain}>
        <div className={styles.authCard}>
          {account?.loggedIn ? (
            <>
              <h1 className={styles.authTitle}>You’re all set</h1>
              <p className={styles.authLead}>One-click emails go to {account.profile.email}</p>
              <div className={styles.authForm}>
                <SubscribeButton list="papers" label="Subscribe to Daily Papers" className={styles.submitBtn} />
                <Link href="/papers" className={styles.forgotLink}>
                  Browse Daily Papers
                </Link>
                <a href={WORKSPACE_URL} className={styles.forgotLink}>
                  Open your OpenVals workspace
                </a>
              </div>
              <p className={styles.authFooter}>
                Not you?{" "}
                <button type="button" onClick={async () => setFailed(!(await logOut()))} className={styles.linkButton}>
                  {failed ? "Couldn’t log out. Try again" : "Use another account"}
                </button>
              </p>
            </>
          ) : (
            <>
              <h1 className={styles.authTitle}>Log in</h1>
              <p className={styles.authLead}>Use your OpenVals account to subscribe and follow authors with one click.</p>
              <LoginForm onLoggedIn={() => router.replace(nextPage())} returnTo={nextPage} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
