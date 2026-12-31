import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Search } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { LETTERS, searchTopics, SUBJECTS, TOPIC_COUNT, TOPICS_PATH, topicsByLetter, type LearnTopic } from "@/lib/tools/learnTopics";
import ToolFrame from "../ToolFrame";
import tools from "../tools.module.css";

export const metadata: Metadata = pageMetadata(TOPICS_PATH);

const MAX_QUERY = 100;

type Param = string | string[] | undefined;
type Props = { searchParams: Promise<{ q?: Param; letter?: Param }> };

const first = (value: Param) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function LearnAnythingPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = first(params.q).trim().slice(0, MAX_QUERY);
  const letter = query ? undefined : LETTERS.find((item) => item === first(params.letter));
  const found = searchTopics(query);

  return (
    <ToolFrame title="Learn anything" lead={`Courses, books, videos and articles for ${TOPIC_COUNT} topics, collected by Learn Anything.`}>
      <Form action={TOPICS_PATH} className={tools.search} role="search">
        <Search size={20} aria-hidden="true" />
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          maxLength={MAX_QUERY}
          placeholder="Try “physics”, “music” or “rust”"
          aria-label="Search topics"
          autoComplete="off"
        />
        <button type="submit">Search</button>
      </Form>

      <nav className={tools.categories} aria-label="Topics by letter">
        <Link href={TOPICS_PATH} scroll={false} aria-current={query || letter ? undefined : "page"}>
          Popular
        </Link>
        {LETTERS.map((item) => (
          <Link key={item} href={`${TOPICS_PATH}?letter=${item}`} scroll={false} aria-current={item === letter ? "page" : undefined}>
            {item.toUpperCase()}
          </Link>
        ))}
      </nav>

      {query ? (
        found.length > 0 ? (
          <Topics name="Topics found" topics={found} />
        ) : (
          <p className={tools.empty} role="status">
            No topics found for “{query}”. Try a broader word, or pick a letter.
          </p>
        )
      ) : letter ? (
        <Topics name={letter.toUpperCase()} topics={topicsByLetter(letter)} />
      ) : (
        SUBJECTS.map(({ name, topics }) => <Topics key={name} name={name} topics={topics} />)
      )}

      <p className={tools.notice}>
        The topics and their resources belong to{" "}
        <a href="https://learn-anything.xyz" target="_blank" rel="noopener noreferrer">
          Learn Anything
        </a>
        . Each topic opens its page from there, which has its own privacy policy and may use cookies. Some links may be old. OpenVals doesn&apos;t choose or
        check them.
      </p>
    </ToolFrame>
  );
}

function Topics({ name, topics }: { name: string; topics: LearnTopic[] }) {
  return (
    <section className={tools.group}>
      <h2>{name}</h2>
      <div className={tools.links}>
        {topics.map((topic) => (
          <Link key={topic.id} href={`${TOPICS_PATH}/${topic.id}`} prefetch={false} title={`${topic.links.toLocaleString("en-US")} links`}>
            {topic.name} <span className={tools.count}>{topic.links.toLocaleString("en-US")}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
