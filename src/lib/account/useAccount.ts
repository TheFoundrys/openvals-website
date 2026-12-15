"use client";

import { useSyncExternalStore } from "react";
import { getAccount, subscribeToAccount } from "./accountStore";

/** Who this browser subscribes as; null on the server and when logged out */
export const useAccount = () => useSyncExternalStore(subscribeToAccount, getAccount, () => null);
