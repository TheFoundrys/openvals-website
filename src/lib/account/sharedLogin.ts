/**
 * Keeps this app's account in step with the login shared across the domain:
 * log in or out in the workspace, and the header here follows.
 */

import { clearAccessToken, endOwnSession, endSharedSession, readSharedSession, usesSharedLogin } from "./appAuth";
import { getAccount, setProfile, signOut } from "./accountStore";
import { syncSubscriptions } from "./subscriptions";

export async function syncSharedLogin(): Promise<void> {
  if (!usesSharedLogin()) return;
  const before = getAccount();
  const session = await readSharedSession();
  // Someone logged in or out here while we were asking: that is newer
  if (getAccount() !== before) return;

  if (session.kind === "out") {
    // A profile from the subscribe form was never a login, so it stays
    clearAccessToken();
    if (before?.loggedIn) signOut();
  } else if (session.kind === "in") {
    const { profile } = session;
    const saved = before?.profile.email.toLowerCase() === profile.email.toLowerCase() ? before.profile : null;
    // Keep what the person typed in the subscribe form where the workspace has nothing
    const merged = {
      email: profile.email,
      name: profile.name || saved?.name || "",
      company: profile.company || saved?.company || "",
      role: profile.role || saved?.role || "",
    };
    const unchanged =
      before?.loggedIn && saved && (Object.keys(merged) as (keyof typeof merged)[]).every((k) => merged[k] === saved[k]);
    if (!unchanged) setProfile(merged, { loggedIn: true });
    await syncSubscriptions(profile.email);
  }
}

/**
 * Log out here and, with shared login, in the workspace too. False if the
 * workspace couldn't be reached: the person is then still logged in.
 */
export async function logOut(): Promise<boolean> {
  if (getAccount()?.loggedIn && usesSharedLogin() && !(await endSharedSession())) return false;
  endOwnSession();
  signOut();
  return true;
}
