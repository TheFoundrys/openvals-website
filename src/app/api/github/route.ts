import { NextResponse } from "next/server";
import { GITHUB_REPO, type RepoStats } from "@/lib/githubRepo";

const TOKEN = process.env.GITHUB_TOKEN || process.env.GITHUB_PAT;

/**
 * GitHub allows 60 requests an hour per server address without a token and
 * 5,000 with one, so counts refresh every 5 minutes, or every minute with a token.
 */
const CACHE_SECONDS = TOKEN ? 60 : 300;

async function fetchStats(token?: string): Promise<RepoStats> {
  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      next: { revalidate: CACHE_SECONDS },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const { stargazers_count: stars, forks_count: forks } = await res.json();
    return typeof stars === "number" && typeof forks === "number" ? { stars, forks } : null;
  } catch {
    return null;
  }
}

/** Live stars and forks for the header. The token stays on the server */
export async function GET() {
  // An expired token fails even for a public repository, so try without it too
  const stats = (TOKEN && (await fetchStats(TOKEN))) || (await fetchStats());
  return NextResponse.json(stats, {
    headers: { "Cache-Control": "public, max-age=0, s-maxage=60" },
  });
}
