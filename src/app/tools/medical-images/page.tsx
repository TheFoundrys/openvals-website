import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Search } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { creditFor, IMAGE_COUNT, searchMedicalImages, TOPICS } from "@/lib/tools/medicalImages";
import CopyButton from "../CopyButton";
import ToolFrame from "../ToolFrame";
import tools from "../tools.module.css";
import DownloadButtons from "./DownloadButtons";
import styles from "./medicalImages.module.css";

export const metadata: Metadata = pageMetadata("/tools/medical-images");

const PATH = "/tools/medical-images";
const PAGE_SIZE = 24;
const MAX_QUERY = 100;
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" };

type Param = string | string[] | undefined;
type Props = { searchParams: Promise<{ q?: Param; topic?: Param; page?: Param }> };

const first = (value: Param) => (Array.isArray(value) ? value[0] : value) ?? "";

function href(query: string, topic?: string, page = 1) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (topic) params.set("topic", topic);
  if (page > 1) params.set("page", String(page));
  return params.size > 0 ? `${PATH}?${params}` : PATH;
}

export default async function MedicalImagesPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = first(params.q).trim().slice(0, MAX_QUERY);
  const topic = TOPICS.find(({ id }) => id === first(params.topic));
  const found = searchMedicalImages(query, topic?.id);
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(first(params.page))) || 1));
  const images = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <ToolFrame
      title="Medical images"
      lead={`${IMAGE_COUNT.toLocaleString("en-US")} free medical and biology drawings for your slides, papers and posters.`}
    >
      <Form action={PATH} className={tools.search} role="search">
        <Search size={20} aria-hidden="true" />
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          maxLength={MAX_QUERY}
          placeholder="Try “heart”, “neuron” or “virus”"
          aria-label="Search medical images"
          autoComplete="off"
        />
        {topic && <input type="hidden" name="topic" value={topic.id} />}
        <button type="submit">Search</button>
      </Form>

      <nav className={tools.categories} aria-label="Topics">
        <Link href={href(query)} scroll={false} aria-current={topic ? undefined : "page"}>
          All
        </Link>
        {TOPICS.map(({ id, name }) => (
          <Link key={id} href={href(query, id)} scroll={false} aria-current={topic?.id === id ? "page" : undefined}>
            {name}
          </Link>
        ))}
      </nav>

      <div className={styles.credit}>
        <p>
          <strong>Free to use, also commercially, if you credit the artist.</strong> Use “Copy credit” under each image. If you change an
          image, say so.
        </p>
      </div>

      <section className={styles.results} aria-label="Images">
        <p className={tools.empty} role="status">
          {found.length === 0
            ? `No images found for “${query}”${topic ? ` in ${topic.name}` : ""}. Try a simpler word, or another topic.`
            : `${found.length.toLocaleString("en-US")} ${found.length === 1 ? "image" : "images"}`}
        </p>
        <ul className={styles.grid}>
          {images.map((image) => (
            <li key={image.url} className={styles.card}>
              <a href={image.url} {...NEW_TAB} className={styles.picture} aria-label={`Open ${image.name} full size`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt="" loading="lazy" />
              </a>
              <h2>{image.name}</h2>
              <p className={styles.artist}>
                {image.artist.url ? (
                  <a href={image.artist.url} {...NEW_TAB}>
                    {image.artist.name}
                  </a>
                ) : (
                  image.artist.name
                )}
                {" · "}
                <a href={image.license.url} {...NEW_TAB}>
                  {image.license.name}
                </a>
              </p>
              <DownloadButtons image={image}>
                <CopyButton text={creditFor(image)} label="Copy credit" describedAs={`Copy the credit for ${image.name}`} />
              </DownloadButtons>
            </li>
          ))}
        </ul>
        {pages > 1 && (
          <nav className={styles.pager} aria-label="Pages">
            {page > 1 ? <Link href={href(query, topic?.id, page - 1)}>Previous</Link> : <span />}
            <span>
              Page {page} of {pages}
            </span>
            {page < pages ? <Link href={href(query, topic?.id, page + 1)}>Next</Link> : <span />}
          </nav>
        )}
      </section>

      <p className={tools.terms}>
        Images by{" "}
        <a href="https://smart.servier.com" {...NEW_TAB}>
          Servier Medical Art
        </a>
        , DBCLS TogoTV and other artists, published by{" "}
        <a href="https://bioicons.com" {...NEW_TAB}>
          Bioicons
        </a>
        . The artists and Bioicons don&apos;t endorse OpenVals. For illustration only, not medical advice.
      </p>
    </ToolFrame>
  );
}
