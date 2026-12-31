import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Header from "@/components/Header";
import { createPageMetadata } from "@/lib/seo";
import { findTopic, TOPICS_PATH, topicUrl } from "@/lib/tools/learnTopics";
import styles from "../../photopea/photopea.module.css";
import topicStyles from "./topic.module.css";

type Props = { params: Promise<{ topic: string }> };

export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic: id } = await params;
  const topic = findTopic(id);
  if (!topic) return {};
  return createPageMetadata({
    title: `Learn ${topic.name}`,
    description: `Resources for learning ${topic.name}, collected by Learn Anything.`,
    path: `${TOPICS_PATH}/${id}`,
    // The content is Learn Anything's own page
    noIndex: true,
  });
}

/** Learn Anything's resource lists have no license to copy, so its own page is shown, live and unchanged */
export default async function LearnTopicPage({ params }: Props) {
  const { topic: id } = await params;
  const topic = findTopic(id);
  if (!topic) notFound();

  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.bar}>
          <Link href={TOPICS_PATH}>
            <ArrowLeft size={16} aria-hidden="true" /> Topics
          </Link>
          <h1>{topic.name}</h1>
          <p>
            <a href={topicUrl(id)} target="_blank" rel="noopener noreferrer" title="Open in a new tab">
              learn-anything.xyz <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </p>
        </div>
        {/* It can open links in new tabs, but can't move this page elsewhere */}
        <div className={topicStyles.frame}>
          <iframe
            src={topicUrl(id)}
            title={`${topic.name} on Learn Anything`}
            className={styles.editor}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="origin"
          />
        </div>
      </main>
    </>
  );
}
