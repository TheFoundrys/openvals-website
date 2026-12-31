import { NextResponse, type NextRequest } from "next/server";
import { absoluteUrl } from "@/lib/seo";
import { CATEGORIES, categoryName, isCategoryId, searchTools } from "@/lib/tools/catalog";
import { searchLinks } from "@/lib/tools/searchLinks";
import { searchSources } from "@/lib/tools/sources";
import { chargeSearch } from "@/lib/tools/access";

export const dynamic = "force-dynamic";

const MAX_QUERY = 200;
const MAX_LIMIT = 10;

const fail = (status: number, code: string, message: string) =>
  NextResponse.json({ data: null, error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });

/**
 * GET /api/v1/search?q=…&category=…&limit=… — the paid search API: the tools
 * that fit a search, and live results from inside them. docs/tools-search-api.md
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = params.get("q")?.trim() ?? "";
  const category = params.get("category") ?? undefined;
  const limit = Number(params.get("limit") ?? 5);

  // Check the request before charging for it
  if (!query || query.length > MAX_QUERY) return fail(400, "INVALID_QUERY", `q must be 1 to ${MAX_QUERY} characters.`);
  if (category !== undefined && !isCategoryId(category)) {
    return fail(400, "INVALID_CATEGORY", `category must be one of: ${CATEGORIES.map(({ id }) => id).join(", ")}.`);
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    return fail(400, "INVALID_LIMIT", `limit must be a whole number from 1 to ${MAX_LIMIT}.`);
  }

  const access = await chargeSearch(request);
  if (!access.ok) return fail(access.status, access.code, access.message);

  const sources = await searchSources(query, { category, limit, paidOnly: true });
  return NextResponse.json(
    {
      data: {
        query,
        tools: searchTools(query, category)
          .slice(0, limit)
          .map(({ id, name, domain, page, own, category: group, text, note }) => ({
            id,
            name,
            url: own && page ? absoluteUrl(page) : `https://${domain}`,
            category: group,
            category_name: categoryName(group),
            description: text,
            note: note ?? null,
          })),
        sources: sources.map(({ id, name, ok, results }) => ({ id, name, status: ok ? "ok" : "unavailable", results })),
        links: searchLinks(query, category).map(({ tool, url }) => ({ id: tool.id, name: tool.name, url })),
        remaining: access.remaining ?? null,
      },
      error: null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
