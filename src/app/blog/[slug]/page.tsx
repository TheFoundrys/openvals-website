import type { Metadata } from "next";
import Link from "next/link";
import { client } from "@/sanity/lib/client";
import { postBySlugQuery, postSlugsQuery, postsQuery } from "@/sanity/lib/queries";
import { PortableText } from "@portabletext/react";
import styles from "@/components/ui.module.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

import { urlFor } from "@/sanity/lib/image";
import BlogAnalytics from "@/components/BlogAnalytics";
import BlogPerformanceDashboard from "@/components/BlogPerformanceDashboard";
import JsonLdScript from "@/components/JsonLd";
import { createPageMetadata } from "@/lib/seo";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/structuredData";
import { getLocalBlogPost, localBlogPosts, toBlogSlug } from "../localPosts";

export const revalidate = 60; // Revalidate every minute

type HeadingLevel = 2 | 3 | 4 | 5 | 6;

// The post title is the page's only h1. Headings inside the body are
// renumbered from h2 (CMS levels ranked in use, then never more than one
// level below the heading before), so a post has no second h1 and no
// skipped level. See docs/typography.md.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function bodyHeadingLevels(body: any): Map<string, HeadingLevel> {
  const blocks = Array.isArray(body) ? body : [];
  const levelOf = (block: { style?: string }) => {
    const m = /^h([1-6])$/.exec(block?.style || "");
    return m ? Number(m[1]) : 0;
  };
  const ranks = [...new Set(blocks.map(levelOf).filter(Boolean))].sort((x, y) => x - y);
  const levels = new Map<string, HeadingLevel>();
  let previous = 1;
  for (const block of blocks) {
    const level = levelOf(block);
    if (!level || !block._key) continue;
    const ranked = 2 + ranks.indexOf(level);
    const next = Math.min(6, ranked, previous + 1) as HeadingLevel;
    levels.set(block._key, next);
    previous = next;
  }
  return levels;
}

function portableComponents(levels: Map<string, HeadingLevel>) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Heading = ({ children, value }: any) => {
    const Tag = `h${levels.get(value?._key) ?? 2}` as "h2";
    return <Tag>{children}</Tag>;
  };
  return {
    ...components,
    block: { h1: Heading, h2: Heading, h3: Heading, h4: Heading, h5: Heading, h6: Heading },
  };
}

const components = {
  types: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    image: ({ value }: any) => {
      if (!value?.asset) return null;
      return (
        <div style={{ margin: "40px 0", borderRadius: "8px", overflow: "hidden" }}>
          <img
            src={urlFor(value).url()}
            alt={value.alt || "OpenVals Research Image"}
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>
      );
    },
  },
};

const toStaticParams = (slugs: string[]) => (
  Array.from(new Set(slugs.map((slug) => toBlogSlug(slug)).filter(Boolean))).map((slug) => ({ slug }))
);

async function resolveSanityPost(decodedSlug: string) {
  const normalized = toBlogSlug(decodedSlug);
  const candidates = Array.from(
    new Set([decodedSlug, decodedSlug.trim(), `${decodedSlug.trim()} `, normalized].filter(Boolean)),
  );

  for (const candidate of candidates) {
    try {
      const post = await client.fetch(postBySlugQuery, { slug: candidate });
      if (post) return post;
    } catch {
      // continue
    }
  }

  try {
    const posts = await client.fetch(postsQuery);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const match = (posts as any[])?.find((post) => {
      const current = post?.slug?.current || "";
      return toBlogSlug(current) === normalized || toBlogSlug(post?.title) === normalized;
    });
    if (match?.slug?.current) {
      return client.fetch(postBySlugQuery, { slug: match.slug.current });
    }
  } catch {
    // fall through
  }

  return null;
}

export async function generateStaticParams() {
  const localSlugs = localBlogPosts.map((p) => p.slug.current);
  try {
    const slugs = await client.fetch(postSlugsQuery);
    return toStaticParams([...slugs, ...localSlugs]);
  } catch (error) {
    console.error("Failed to fetch slugs from Sanity", error);
    return toStaticParams([
      "future-of-ai-validation",
      "understanding-adversarial-attacks",
      ...localSlugs,
    ]);
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug).trim();
  const canonicalSlug = toBlogSlug(decodedSlug);
  const localPost = getLocalBlogPost(decodedSlug);

  if (localPost) {
    return createPageMetadata({
      title: localPost.title,
      description:
        localPost.summary ||
        `${localPost.title} — OpenVals research and commentary on AI validation and assurance.`,
      path: `/blog/${toBlogSlug(localPost.slug.current)}`,
      image: localPost.imageUrl || undefined,
      type: "article",
      keywords: ["OpenVals Blog", "AI Validation", localPost.topic || "AI Assurance"],
    });
  }

  try {
    const post = await resolveSanityPost(decodedSlug);
    if (post?.title) {
      return createPageMetadata({
        title: post.title,
        description:
          post.excerpt ||
          post.description ||
          `${post.title} — OpenVals blog on AI validation and trust.`,
        path: `/blog/${toBlogSlug(post.slug?.current || canonicalSlug)}`,
        type: "article",
      });
    }
  } catch {
    // Fall through to default
  }

  return createPageMetadata({
    title: "Blog Post",
    description: "OpenVals blog on AI validation, assurance, and trustworthy AI systems.",
    path: `/blog/${canonicalSlug}`,
    type: "article",
  });
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug).trim();
  const canonicalSlug = toBlogSlug(decodedSlug);
  const localPost = getLocalBlogPost(decodedSlug);

  if (localPost?.externalUrl) {
    return (
      <html lang="en">
        <head>
          <meta httpEquiv="refresh" content={`0;url=${localPost.externalUrl}`} />
          <title>Redirecting...</title>
        </head>
        <body style={{ background: "#0a0a0c", color: "#fff", fontFamily: "sans-serif", padding: "40px", textAlign: "center" }}>
          <p>Redirecting to <a href={localPost.externalUrl} style={{ color: "#60a5fa" }}>{localPost.title}</a>...</p>
          <script
            dangerouslySetInnerHTML={{
              __html: `window.location.href = ${JSON.stringify(localPost.externalUrl)};`,
            }}
          />
        </body>
      </html>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let post: any;
  try {
    post = await resolveSanityPost(decodedSlug);
  } catch (error) {
    console.error("Failed to fetch post from Sanity", error);
  }

  // Fallback data for specific demo slugs or when fetch fails entirely
  if (!post && (canonicalSlug === "future-of-ai-validation" || canonicalSlug === "understanding-adversarial-attacks")) {
    post = {
      title: canonicalSlug === "future-of-ai-validation" ? "The Future of AI Validation" : "Understanding Adversarial Attacks",
      slug: { current: canonicalSlug },
      publishedAt: new Date().toISOString(),
      author: { name: "Vishwanath Akuthota" },
      imageUrl: decodedSlug === "future-of-ai-validation"
        ? "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=1200"
        : "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1200",
      body: [
        {
          _type: "block",
          children: [{ _type: "span", text: "As AI systems become more autonomous and complex, the traditional methods of validation are becoming obsolete. At OpenVals, we are pioneering a new framework that combines adversarial pressure-testing with rigorous algorithmic verification to ensure that models remain reliable even under hostile conditions." }]
        },
        {
          _type: "block",
          children: [{ _type: "span", text: "Modern enterprises cannot afford to deploy 'black box' models. Our research indicates that 85% of early-stage LLM deployments are vulnerable to sophisticated prompt injection attacks that bypass standard filters. The future of AI validation lies in creating active, defensive layers that validate every input and output in real-time." }]
        }
      ]
    };
  }

  if (!post) {
    return (
      <>
        <Header />
        <main className={styles.section} style={{ paddingTop: "140px", textAlign: "center" }}>
          <div className="container">
            <h2 style={{ font: "var(--font-heading-xxlarge)", marginBottom: "20px" }}>Article Not Found</h2>
            <p style={{ color: "var(--text-muted)", marginBottom: "40px" }}>The research paper you are looking for might have been moved or archived.</p>
            <Link href="/blog" className={styles.button} style={{ background: "var(--accent-fill)", color: "#fff" }}>
              Explore Other Research
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const articlePath = `/blog/${toBlogSlug(post?.slug?.current || canonicalSlug)}`;
  const articleDescription =
    post.analytics?.topic
      ? `${post.title} — ${post.analytics.topic}`
      : `${post.title} — OpenVals research on AI validation and assurance.`;

  return (
    <>
      <JsonLdScript
        data={[
          articleJsonLd({
            title: post.title,
            description: articleDescription,
            path: articlePath,
            image: post.mainImage ? urlFor(post.mainImage).url() : post.imageUrl,
            datePublished: post.publishedAt,
            dateModified: post.publishedAt,
            authorName: post.author?.name,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: articlePath },
          ]),
        ]}
      />
      <Header />

      <main className={styles.section} style={{ paddingTop: "clamp(100px, 12vw, 160px)" }}>
        <div className={styles.blogContainer}>
          {/* BREADCRUMBS */}
          <nav aria-label="Breadcrumb" style={{ marginBottom: "32px", fontSize: "var(--font-size-body-medium)", fontWeight: 500 }}>
            <Link href="/blog" style={{ color: "var(--accent)" }}>Research</Link>
            <span style={{ margin: "0 12px", opacity: 0.3 }}>/</span>
            <span style={{ color: "var(--text-muted)" }}>Article</span>
          </nav>

          <header className={styles.blogHeader}>
            {post.analytics?.topic && (
              <div style={{ color: "var(--accent)", fontSize: "var(--font-size-body-medium)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "1px", marginBottom: "12px" }}>
                {post.analytics.topic}
              </div>
            )}
            <h1 className={styles.blogTitle}>{post.title}</h1>

            <div className={styles.authorRow}>
              <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "var(--accent-fill)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "var(--font-size-body-large)", fontWeight: "500", color: "#fff" }}>
                {post.author?.name?.charAt(0) || "O"}
              </div>
              <div>
                <div style={{ fontSize: "var(--font-size-body-large)", fontWeight: 500 }}>{post.author?.name}</div>
                <div style={{ fontSize: "var(--font-size-body-medium)", color: "var(--text-muted)" }}>
                  {new Date(post.publishedAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </div>
              </div>
            </div>

            {(post.mainImage || post.imageUrl) && (
              <div style={{ marginBottom: "24px", borderRadius: "24px", overflow: "hidden", boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}>
                <img
                  src={post.mainImage ? urlFor(post.mainImage).url() : post.imageUrl}
                  alt={post.title}
                  style={{ width: "100%", height: "auto", display: "block", background: "#000" }}
                />
              </div>
            )}
          </header>

          <article className={styles.articleBody}>
            <PortableText value={post.body} components={portableComponents(bodyHeadingLevels(post.body))} />
          </article>

          <div style={{ marginTop: "60px", paddingTop: "40px", borderTop: "1px solid var(--border)", textAlign: "center" }}>
            <p style={{ fontSize: "var(--font-size-body-large)", marginBottom: "24px", color: "var(--text-muted)" }}>Interested in securing your AI deployment?</p>
            <Link
              id="blog-cta-discuss"
              href="https://calendly.com/vishwanath-akuthota/30min"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.button}
              style={{ background: "var(--accent-fill)", color: "#fff" }}
            >
              Discuss Custom Validation
            </Link>
          </div>

          {/* INTERNAL PERFORMANCE DASHBOARD (Hidden by default, show with ?stats=true) */}
          {post.analytics && (
            <BlogPerformanceDashboard slug={post.slug.current} analytics={post.analytics} />
          )}
        </div>
        <BlogAnalytics slug={post.slug.current} ctaId="blog-cta-discuss" />
      </main>

      <Footer />
    </>
  );
}
