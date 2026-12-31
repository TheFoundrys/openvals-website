"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import SignupForm from "@/components/SignupForm";
import ThemeToggle from "@/components/ThemeToggle";
import { WORKSPACE_URL } from "@/lib/account/appAuth";
import { nextPage, useAuthHref } from "@/lib/account/authLinks";
import { logOut } from "@/lib/account/sharedLogin";
import { useAccount } from "@/lib/account/useAccount";
import { useSharedLogin } from "@/lib/account/useSharedLogin";
import styles from "../auth.module.css";

/** Create an account here; the account and its workspace live in the OpenVals workspace app */
export default function SignupPage() {
  const account = useAccount();
  const router = useRouter();
  const loginHref = useAuthHref("/auth/login");
  const sharedLogin = useSharedLogin();
  const [created, setCreated] = useState(false);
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
              <h1 className={styles.authTitle}>{created ? "Your account is ready" : "You’re already logged in"}</h1>
              <p className={styles.authLead}>You’re logged in as {account.profile.email}</p>
              <div className={styles.authForm}>
                <button type="button" className={styles.submitBtn} onClick={() => router.replace(nextPage())}>
                  Continue
                </button>
                <a href={WORKSPACE_URL} className={styles.workspaceLink}>
                  Open your OpenVals workspace
                </a>
                {!sharedLogin && (
                  <p className={styles.authNote}>The workspace asks you to log in once more, with the same email and password.</p>
                )}
              </div>
              <p className={styles.authFooter}>
                Not you?{" "}
                <button
                  type="button"
                  onClick={async () => {
                    setCreated(false);
                    setFailed(!(await logOut()));
                  }}
                  className={styles.linkButton}
                >
                  {failed ? "Couldn’t log out. Try again" : "Use another account"}
                </button>
              </p>
            </>
          ) : (
            <>
              <h1 className={styles.authTitle}>Create account</h1>
              <p className={styles.authLead}>Start your free OpenVals workspace.</p>
              <SignupForm onSignedUp={() => setCreated(true)} />
              <p className={styles.authFooter}>
                Already have an account? <Link href={loginHref}>Log in</Link>
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
