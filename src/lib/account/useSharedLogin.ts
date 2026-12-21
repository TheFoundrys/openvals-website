"use client";

import { useSyncExternalStore } from "react";
import { usesSharedLogin } from "./appAuth";

const never = () => () => {};

/** Whether people log in at the workspace instead of with a form here; false on the server */
export const useSharedLogin = () => useSyncExternalStore(never, usesSharedLogin, () => false);
