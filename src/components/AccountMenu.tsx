"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut, Newspaper } from "lucide-react";
import { authorHref } from "@/app/papers/papersLinks";
import { signOut, type Account } from "@/lib/account/accountStore";
import { APP_URL } from "@/lib/account/appAuth";
import { useAccount } from "@/lib/account/useAccount";
import { initials } from "@/lib/initials";
import ui from "./ui.module.css";
import styles from "./AccountMenu.module.css";

const AUTHOR = "author:";

/** The account, only when someone really logged in (not just filled in a form) */
function useLoggedIn(): Account | null {
  const account = useAccount();
  return account?.loggedIn ? account : null;
}

/** The website's own login, which comes back to the page it was opened from */
const useLoginHref = () => `/auth/login?next=${encodeURIComponent(usePathname() || "/")}`;

/** Header: Log In and Sign Up, or the person's picture with their menu */
export default function AccountMenu() {
  const account = useLoggedIn();
  const loginHref = useLoginHref();
  if (account) return <ProfileButton account={account} />;
  return (
    <>
      <Link href={loginHref} className={ui.headerLoginTextBtn}>
        Log In
      </Link>
      <Link href={`${APP_URL}/auth/signup`} target="_blank" rel="noopener noreferrer" className={ui.headerSignUpPillBtn}>
        Sign Up
      </Link>
    </>
  );
}

/** The same, inside the mobile menu */
export function MobileAccount({ onNavigate }: { onNavigate: () => void }) {
  const account = useLoggedIn();
  const loginHref = useLoginHref();
  // On a phone the picture stays in the header bar, so nothing is needed here
  if (account) return null;
  return (
    <>
      <Link
        href={`${APP_URL}/auth/signup`}
        target="_blank"
        rel="noopener noreferrer"
        className={ui.mobileCtaButton}
        onClick={onNavigate}
      >
        Sign Up
      </Link>
      <Link href={loginHref} className={ui.mobileLoginBtn} onClick={onNavigate}>
        Log In
      </Link>
    </>
  );
}

function ProfileButton({ account }: { account: Account }) {
  const { name, email } = account.profile;
  const following = account.subscriptions.filter((s) => s.startsWith(AUTHOR)).map((s) => s.slice(AUTHOR.length));
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.avatar}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Your account: ${name || email}`}
      >
        {initials(name || email)}
      </button>

      {open && (
        <div className={styles.menu}>
          <div className={styles.who}>
            {name && <span className={styles.name}>{name}</span>}
            <span className={styles.email}>{email}</span>
          </div>

          <Link href="/papers" className={styles.item} onClick={close}>
            <Newspaper size={16} aria-hidden="true" /> Daily Papers
          </Link>

          {following.length > 0 && (
            <div className={styles.group}>
              <span className={styles.groupLabel}>Following</span>
              <div className={styles.following}>
                {following.map((author) => (
                  <Link key={author} href={authorHref(author)} className={styles.item} onClick={close}>
                    <span className={styles.miniAvatar} aria-hidden="true">
                      {initials(author)}
                    </span>
                    <span className={styles.itemText}>{author}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className={styles.group}>
            <a href={`${APP_URL}/auth/login`} target="_blank" rel="noopener noreferrer" className={styles.item} onClick={close}>
              <ExternalLink size={16} aria-hidden="true" /> OpenVals workspace
            </a>
            <button type="button" className={styles.item} onClick={signOut}>
              <LogOut size={16} aria-hidden="true" /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
