import { createHash, randomUUID } from "node:crypto";

/* Who may call the paid search API. The Playground backend owns accounts, keys
   and payments; this only asks it to take one search from a key's balance.
   See docs/tools-search-api.md. */

export type Access = { ok: true; remaining?: number } | { ok: false; status: 401 | 402 | 429 | 503; code: string; message: string };

const DENIED = {
  401: { code: "INVALID_KEY", message: "Send a valid API key as: Authorization: Bearer <key>" },
  402: { code: "PAYMENT_REQUIRED", message: "This key has no searches left. Add more to continue." },
  429: { code: "RATE_LIMITED", message: "Too many requests. Please try again in a minute." },
  503: { code: "UNAVAILABLE", message: "The search API is not available right now. You have not been charged." },
} as const;

const deny = (status: keyof typeof DENIED): Access => ({ ok: false, status, ...DENIED[status] });

/** Takes payment for one search. Anything unexpected refuses the search instead of giving it away. */
export async function chargeSearch(request: Request): Promise<Access> {
  const key = request.headers.get("authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!key) return deny(401);

  const billingUrl = process.env.TOOLS_BILLING_URL;
  if (billingUrl) {
    try {
      const response = await fetch(billingUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
          "X-Service-Secret": process.env.TOOLS_BILLING_SECRET ?? "",
        },
        body: JSON.stringify({ product: "tools-search", units: 1, request_id: randomUUID() }),
        signal: AbortSignal.timeout(5000),
        cache: "no-store",
      });
      if (response.ok) {
        const body = (await response.json()) as { data?: { remaining?: number } };
        return { ok: true, remaining: body.data?.remaining };
      }
      if (response.status === 401 || response.status === 402 || response.status === 429) return deny(response.status);
    } catch (error) {
      console.error("Tools search: billing failed:", error);
    }
    return deny(503);
  }

  // Until billing is connected: test keys only, stored as SHA-256 hashes
  const testKeys = (process.env.TOOLS_TEST_KEY_HASHES ?? "").split(",").map((hash) => hash.trim()).filter(Boolean);
  if (testKeys.length === 0) return deny(503);
  return testKeys.includes(createHash("sha256").update(key).digest("hex")) ? { ok: true } : deny(401);
}
