import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLdScript from "@/components/JsonLd";
import { absoluteUrl, createPageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structuredData";
import { AIxlenceDocsContent } from "../AIxlenceDocsContent";
import { FAQS } from "../aixlenceDocsPages";
import { aixlencePage, aixlencePageIds, aixlencePagePath, aixlenceSection, isAIxlenceDocsPageId } from "../aixlenceDocsData";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return aixlencePageIds.filter((id) => id !== "overview").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isAIxlenceDocsPageId(slug)) notFound();
  const page = aixlencePage(slug);
  return createPageMetadata({
    title: slug === "openvals-integration" ? page.title : `${page.title} - AIxLence Docs`,
    description: page.lead,
    path: aixlencePagePath(slug),
    keywords: ["AIxLence", "Enterprise AI Decision Intelligence", "AI readiness assessment", aixlenceSection(slug), page.title],
  });
}

export default async function AIxlenceDocsSlugPage({ params }: Props) {
  const { slug } = await params;
  if (!isAIxlenceDocsPageId(slug) || slug === "overview") notFound();

  const page = aixlencePage(slug);
  const path = aixlencePagePath(slug);

  return (
    <>
      <JsonLdScript
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "AIxLence Docs", path: "/aixlence-docs" },
            { name: page.title, path },
          ]),
          slug === "faq"
            ? {
                "@type": "FAQPage",
                mainEntity: FAQS.map(({ q, a }) => ({
                  "@type": "Question",
                  name: q,
                  acceptedAnswer: { "@type": "Answer", text: a },
                })),
              }
            : {
                "@type": "TechArticle",
                headline: page.title,
                description: page.lead,
                articleSection: aixlenceSection(slug),
                mainEntityOfPage: absoluteUrl(path),
                publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
              },
        ]}
      />
      <AIxlenceDocsContent pageId={slug} />
    </>
  );
}
