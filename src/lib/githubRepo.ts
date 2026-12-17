/** The open-source repository the site links to */
export const GITHUB_REPO = "vishwanathakuthota/openvals";
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO}`;

/** Answer of /api/github; null when GitHub can't be reached */
export type RepoStats = { stars: number; forks: number } | null;
