"use client";

import { useEffect } from "react";
import { syncSharedLogin } from "@/lib/account/sharedLogin";

/** At most one check a minute when someone keeps switching tabs */
const MIN_GAP_MS = 60_000;

/** Checks the shared login when a page opens and when someone comes back to the tab */
export default function SharedLoginSync() {
  useEffect(() => {
    let last = 0;
    const check = () => {
      if (document.visibilityState !== "visible" || (last && Date.now() - last < MIN_GAP_MS)) return;
      last = Date.now();
      void syncSharedLogin();
    };
    check();
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, []);
  return null;
}
