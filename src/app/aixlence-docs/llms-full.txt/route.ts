import { absoluteUrl } from "@/lib/seo";
import { aixlencePageIds, aixlencePageMarkdown } from "../aixlenceDocsData";

export const dynamic = "force-static";

/** All the AIxLence docs in one Markdown file, for AI tools */
export function GET() {
  const text = aixlencePageIds.map((id) => aixlencePageMarkdown(id, absoluteUrl)).join("\n\n---\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
