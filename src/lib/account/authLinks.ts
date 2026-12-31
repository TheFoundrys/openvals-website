"use client";

import { useSyncExternalStore } from "react";

const FALLBACK = "/papers";
const never = () => () => {};

/** ?next=: the page Log In or Sign Up was clicked on. Only pages of this site, never login or sign-up themselves */
export function nextPage(): string {
  try {
    const url = new URL(new URLSearchParams(window.location.search).get("next") || FALLBACK, window.location.origin);
    if (url.origin !== window.location.origin || url.pathname.startsWith("/auth")) return FALLBACK;
    return url.pathname + url.search;
  } catch {
    return FALLBACK;
  }
}

/** A link to login or sign-up that comes back to where the person started */
export function useAuthHref(page: "/auth/login" | "/auth/signup"): string {
  return useSyncExternalStore(
    never,
    () => {
      const { pathname, search } = window.location;
      const next = pathname.startsWith("/auth") ? nextPage() : pathname + search;
      return `${page}?next=${encodeURIComponent(next)}`;
    },
    () => page,
  );
}
