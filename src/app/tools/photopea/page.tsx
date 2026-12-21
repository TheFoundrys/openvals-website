import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import { pageMetadata } from "@/lib/seo";
import styles from "./photopea.module.css";

export const metadata: Metadata = pageMetadata("/tools/photopea");

/** The settings after the # open the editor instead of Photopea's welcome page */
const EDITOR_URL = `https://www.photopea.com/#${encodeURIComponent(JSON.stringify({ environment: {} }))}`;

/** Photopea lets other apps show its editor in a frame: photopea.com/api */
export default function PhotopeaPage() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.bar}>
          <Link href="/tools">
            <ArrowLeft size={16} aria-hidden="true" /> Tools
          </Link>
          <h1>Photopea</h1>
          <p>
            Made by{" "}
            <a href="https://www.photopea.com" target="_blank" rel="noopener noreferrer">
              photopea.com
            </a>
          </p>
        </div>
        <iframe src={EDITOR_URL} title="Photopea image editor" className={styles.editor} allow="clipboard-read; clipboard-write; fullscreen" />
      </main>
    </>
  );
}
