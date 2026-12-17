import Link from "next/link";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { postsQuery } from "../../sanity/lib/queries";
import styles from "../../components/ui.module.css";
import blogStyles from "./blog.module.css";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { blogPostPath, mergeLocalBlogPosts } from "./localPosts";
import SubscribeButton from "../../components/SubscribeDialog";

export const revalidate = 60; // Revalidate every minute

export default async function BlogIndex() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let posts: any[] = [];
  try {
    posts = mergeLocalBlogPosts(await client.fetch(postsQuery));
  } catch (error) {
    console.error("Failed to fetch posts from Sanity", error);
    // Dummy posts for local development with realistic images
    posts = mergeLocalBlogPosts([
      {
        _id: "demo1",
        title: "The Future of AI Validation",
        slug: { current: "future-of-ai-validation" },
        publishedAt: new Date().toISOString(),
        author: { name: "Vishwanath Akuthota" },
        imageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=800"
      },
      {
        _id: "demo2",
        title: "Understanding Adversarial Attacks",
        slug: { current: "understanding-adversarial-attacks" },
        publishedAt: new Date().toISOString(),
        author: { name: "OpenVals Team" },
        imageUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800"
      }
    ]);
  }

  return (
    <>
      <Header />

      <main className={`${styles.section} ${blogStyles.blogMain}`}>
        <div className="container" style={{ margin: "0 auto", padding: "0 var(--container-padding)" }}>
          <div style={{ marginBottom: "60px" }}>
            <h1 
              style={{ font: "var(--font-heading-xxlarge)", marginBottom: "24px" }}
              className={styles.sectionTitleHighlighted}
            >
              OpenVals Research <br /><span style={{ color: "var(--accent)" }}>& Blog</span>.
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "var(--font-size-body-large)", maxWidth: "600px" }}>
              Deep-tech insights into AI reliability, prompt injection defense, and model validation.
            </p>
            <div style={{ marginTop: "24px" }}>
              <SubscribeButton label="Subscribe by email" showIcon />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: "24px" }}>
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {posts.map((post: any) => (
              <Link
                key={post._id}
                href={blogPostPath(post)}
                target={post.externalUrl ? "_blank" : undefined}
                rel={post.externalUrl ? "noopener noreferrer" : undefined}
                className={styles.card}
                style={{ display: "flex", flexDirection: "column", padding: 0, overflow: "hidden", border: "1px solid var(--border)", background: "var(--secondary-bg)", height: "100%" }}
              >
                <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", background: "#000", overflow: "hidden", borderBottom: "1px solid var(--border)" }}>
                  {(post.mainImage || post.imageUrl) ? (
                    <img
                      src={post.mainImage ? urlFor(post.mainImage).url() : post.imageUrl}
                      alt={post.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  ) : (
                    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(96, 165, 250,0.05)", color: "var(--accent)" }}>
                      OpenVals Research
                    </div>
                  )}
                </div>

                <div style={{ padding: "clamp(20px, 4vw, 32px)", flexGrow: 1, display: "flex", flexDirection: "column" }}>
                  <h2 style={{ font: "var(--font-heading-large)", marginBottom: "16px" }}>{post.title}</h2>
                  <div style={{ marginTop: "auto" }}>
                    <p style={{ fontSize: "var(--font-size-body-medium)", color: "var(--text-muted)", marginBottom: "20px" }}>
                      {new Date(post.publishedAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", borderTop: "1px solid var(--border)", paddingTop: "20px" }}>
                      <div style={{ width: "32px", height: "32px", borderRadius: "50%", overflow: "hidden", background: "var(--accent-fill)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "500", fontSize: "var(--font-size-body-small)", color: "#fff" }}>
                        {post.author?.name?.charAt(0) || "O"}
                      </div>
                      <span style={{ fontSize: "var(--font-size-body-medium)", fontWeight: 500 }}>{post.author?.name}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {posts.length === 0 && (
            <p style={{ textAlign: "center", padding: "100px 0", color: "var(--text-muted)" }}>
              No research articles published yet. Check back soon.
            </p>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
