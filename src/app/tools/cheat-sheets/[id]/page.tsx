import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createPageMetadata } from "@/lib/seo";
import { findSheet, loadSheet, SHEETS_PATH, sourceUrl } from "@/lib/tools/cheatSheets";
import { renderSheet } from "@/lib/tools/renderSheet";
import ToolFrame from "../../ToolFrame";
import tools from "../../tools.module.css";
import CopyCode from "../CopyCode";
import SheetCredit from "../SheetCredit";
import styles from "./sheet.module.css";

type Props = { params: Promise<{ id: string }> };

/** Each sheet is built on its first visit, then kept */
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const sheet = findSheet(id);
  if (!sheet) return {};
  return createPageMetadata({
    title: `${sheet.title} cheat sheet`,
    description: `A quick guide to ${sheet.title}, with examples to copy.`,
    path: `${SHEETS_PATH}/${id}`,
    // The same text is on the authors' site, which should be the one search engines list
    noIndex: true,
  });
}

export default async function CheatSheetPage({ params }: Props) {
  const { id } = await params;
  const sheet = findSheet(id);
  if (!sheet) notFound();
  const { intro, sections } = renderSheet(await loadSheet(id));
  const titled = sections.filter(({ title }) => title);

  return (
    <ToolFrame title={sheet.title} lead={intro} back={{ href: SHEETS_PATH, label: "Cheat sheets" }}>
      {titled.length > 1 && (
        <nav className={tools.categories} aria-label="On this page">
          {titled.map(({ id: anchor, title }) => (
            <Link key={anchor} href={`#${anchor}`}>
              {title}
            </Link>
          ))}
        </nav>
      )}
      <CopyCode className={styles.sheet}>
        {sections.map((section) => (
          <section key={section.id} id={section.id} className={styles.section}>
            {section.title && <h2>{section.title}</h2>}
            {section.html && <div className={styles.text} dangerouslySetInnerHTML={{ __html: section.html }} />}
            {section.cards.length > 0 && (
              <div className={`${styles.cards} ${section.layout}`}>
                {section.cards.map((card) => (
                  <article key={card.id} id={card.id} className={`${styles.card} ${card.layout}`}>
                    {card.title && <h3>{card.title}</h3>}
                    <div className={styles.text} dangerouslySetInnerHTML={{ __html: card.html }} />
                  </article>
                ))}
              </div>
            )}
          </section>
        ))}
      </CopyCode>
      <SheetCredit source={sourceUrl(id)} />
    </ToolFrame>
  );
}
