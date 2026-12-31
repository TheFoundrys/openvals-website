import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Search } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { searchCheatSheets, SHEET_CATEGORIES, SHEET_COUNT, SHEETS_PATH } from "@/lib/tools/cheatSheets";
import ToolFrame from "../ToolFrame";
import tools from "../tools.module.css";
import SheetCredit from "./SheetCredit";

export const metadata: Metadata = pageMetadata(SHEETS_PATH);

const MAX_QUERY = 100;

type Param = string | string[] | undefined;
type Props = { searchParams: Promise<{ q?: Param; category?: Param }> };

const first = (value: Param) => (Array.isArray(value) ? value[0] : value) ?? "";

function href(query: string, category?: string) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  return params.size > 0 ? `${SHEETS_PATH}?${params}` : SHEETS_PATH;
}

export default async function CheatSheetsPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = first(params.q).trim().slice(0, MAX_QUERY);
  const category = SHEET_CATEGORIES.find(({ id }) => id === first(params.category));
  const found = searchCheatSheets(query);
  const groups = SHEET_CATEGORIES.filter(({ id }) => !category || id === category.id)
    .map(({ id, name }) => ({ id, name, sheets: found.filter((sheet) => sheet.category === name) }))
    .filter(({ sheets }) => sheets.length > 0);

  return (
    <ToolFrame title="Cheat sheets" lead={`${SHEET_COUNT} quick guides to programming languages, commands and keyboard shortcuts.`}>
      <Form action={SHEETS_PATH} className={tools.search} role="search">
        <Search size={20} aria-hidden="true" />
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          maxLength={MAX_QUERY}
          placeholder="Try “python”, “git” or “figma”"
          aria-label="Search cheat sheets"
          autoComplete="off"
        />
        {category && <input type="hidden" name="category" value={category.id} />}
        <button type="submit">Search</button>
      </Form>

      <nav className={tools.categories} aria-label="Categories">
        <Link href={href(query)} scroll={false} aria-current={category ? undefined : "page"}>
          All
        </Link>
        {SHEET_CATEGORIES.map(({ id, name }) => (
          <Link key={id} href={href(query, id)} scroll={false} aria-current={category?.id === id ? "page" : undefined}>
            {name}
          </Link>
        ))}
      </nav>

      {groups.length === 0 && (
        <p className={tools.empty} role="status">
          No cheat sheets found for “{query}”{category && ` in ${category.name}`}. Try the name of a language or an app.
        </p>
      )}
      {groups.map(({ id, name, sheets }) => (
        <section key={id} className={tools.group}>
          <h2>
            {name} <span className={tools.count}>{sheets.length}</span>
          </h2>
          <div className={tools.links}>
            {sheets.map((sheet) => (
              <Link key={sheet.id} href={`${SHEETS_PATH}/${sheet.id}`} prefetch={false}>
                {sheet.title}
              </Link>
            ))}
          </div>
        </section>
      ))}
      <SheetCredit />
    </ToolFrame>
  );
}
