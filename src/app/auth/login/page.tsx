"use client";

import Link from "next/link";
import Logo from "@/components/Logo";
import LoginForm from "@/components/LoginForm";
import SubscribeButton from "@/components/SubscribeDialog";
import ThemeToggle from "@/components/ThemeToggle";
import { signOut } from "@/lib/account/accountStore";
import { APP_URL } from "@/lib/account/appAuth";
import { useAccount } from "@/lib/account/useAccount";
import styles from "../auth.module.css";

/**
 * Log in on the website, for one-click subscribing and following. The app
 * keeps its own login, so opening the workspace may ask again.
 */
export default function LoginPage() {
  const account = useAccount();

  return (
    <div className={styles.authPage}>
      <div className={styles.authTop}>
        <Logo size="sm" font="serif" />
        <ThemeToggle />
      </div>

      <main className={styles.authMain}>
        <div className={styles.authCard}>
          {account ? (
            <>
              <h1 className={styles.authTitle}>You’re all set</h1>
              <p className={styles.authLead}>One-click emails go to {account.profile.email}</p>
              <div className={styles.authForm}>
                <SubscribeButton list="papers" label="Subscribe to Daily Papers" className={styles.submitBtn} />
                <Link href="/papers" className={styles.forgotLink}>
                  Browse Daily Papers
                </Link>
                <a href={`${APP_URL}/auth/login`} className={styles.forgotLink}>
                  Open your OpenVals workspace
                </a>
              </div>
              <p className={styles.authFooter}>
                Not you?{" "}
                <button type="button" onClick={signOut} className={styles.linkButton}>
                  Use another account
                </button>
              </p>
            </>
          ) : (
            <>
              <h1 className={styles.authTitle}>Log in</h1>
              <p className={styles.authLead}>Use your OpenVals account to subscribe and follow authors with one click.</p>
              <LoginForm />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
