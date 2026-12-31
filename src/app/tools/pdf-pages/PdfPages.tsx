"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { ArrowDown, ArrowUp, FileUp, X } from "lucide-react";
import type { PDFDocument } from "pdf-lib";
import { readPages } from "@/lib/tools/pages";
import styles from "../toolPage.module.css";

type Item = { id: number; name: string; doc: PDFDocument; count: number; pages: string };
type Output = { url: string; pages: number; name: string };

const plural = (count: number) => `${count} ${count === 1 ? "page" : "pages"}`;

/** Opens the files that can be read, and says why the others can't */
async function openFiles(files: File[]) {
  // Loaded when it is first needed: it is large
  const { PDFDocument } = await import("pdf-lib");
  const opened: Array<Omit<Item, "id" | "pages">> = [];
  const problems: string[] = [];
  for (const file of files) {
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      opened.push({ name: file.name, doc, count: doc.getPageCount() });
    } catch (reason) {
      problems.push(
        // Its EncryptedPDFError fails instanceof, so go by the message
        reason instanceof Error && reason.message.includes("is encrypted")
          ? `${file.name} is protected. Remove its password first.`
          : `${file.name} couldn’t be opened as a PDF.`,
      );
    }
  }
  return { opened, problems };
}

export default function PdfPages() {
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [output, setOutput] = useState<Output | null>(null);
  const nextId = useRef(0);

  useEffect(() => {
    if (output) return () => URL.revokeObjectURL(output.url);
  }, [output]);

  function change(update: (items: Item[]) => Item[]) {
    setItems(update);
    setOutput(null);
    setError("");
  }

  async function add(list: FileList | null) {
    const files = Array.from(list ?? []);
    if (files.length === 0 || busy) return;
    setBusy(true);
    try {
      const { opened, problems } = await openFiles(files);
      change((current) => [...current, ...opened.map((file) => ({ ...file, id: nextId.current++, pages: "" }))]);
      setError(problems.join(" "));
    } catch {
      setError("The PDF tool couldn’t load. Check your connection and try again.");
    }
    setBusy(false);
  }

  function move(index: number, by: number) {
    change((current) => {
      const next = [...current];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });
  }

  async function make() {
    setBusy(true);
    setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const result = await PDFDocument.create();
      for (const { doc, count, pages } of items) {
        const copied = await result.copyPages(doc, readPages(pages, count) ?? []);
        copied.forEach((page) => result.addPage(page));
      }
      const bytes = await result.save();
      setOutput({
        url: URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" })),
        pages: result.getPageCount(),
        name: items.length === 1 ? `${items[0].name.replace(/\.pdf$/i, "")}-pages.pdf` : "merged.pdf",
      });
    } catch {
      setError("The PDF couldn’t be made. One of the files may be damaged.");
    }
    setBusy(false);
  }

  const ready = items.length > 0 && items.every(({ pages, count }) => readPages(pages, count));

  return (
    <div className={styles.tool}>
      <label
        className={styles.drop}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event: DragEvent) => {
          event.preventDefault();
          add(event.dataTransfer.files);
        }}
      >
        <input
          type="file"
          accept="application/pdf,.pdf"
          multiple
          disabled={busy}
          onChange={async (event) => {
            const input = event.target;
            await add(input.files);
            // So the same file can be added again
            input.value = "";
          }}
        />
        <FileUp size={24} aria-hidden="true" />
        <span>{items.length > 0 ? "Add more PDFs" : "Choose PDFs, or drop them here"}</span>
      </label>

      {items.length > 0 && (
        <ol className={styles.files}>
          {items.map(({ id, name, count, pages }, i) => {
            const wrong = !readPages(pages, count);
            return (
              <li key={id}>
                <div className={styles.fileName}>
                  <p>{name}</p>
                  <p className={wrong ? styles.error : styles.hint}>
                    {wrong ? `Use pages from 1 to ${count}, like 1-3, 5` : plural(count)}
                  </p>
                </div>
                <div className={styles.field}>
                  <input
                    value={pages}
                    disabled={busy}
                    onChange={(event) => {
                      const value = event.target.value;
                      change((current) => current.map((item) => (item.id === id ? { ...item, pages: value } : item)));
                    }}
                    placeholder="All pages"
                    aria-label={`Pages to keep from ${name}`}
                    aria-invalid={wrong}
                    autoComplete="off"
                  />
                </div>
                <div className={styles.fileButtons}>
                  <button type="button" onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label={`Move ${name} up`}>
                    <ArrowUp size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={busy || i === items.length - 1}
                    aria-label={`Move ${name} down`}
                  >
                    <ArrowDown size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => change((current) => current.filter((item) => item.id !== id))}
                    disabled={busy}
                    aria-label={`Remove ${name}`}
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {items.length > 0 && !output && (
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={make} disabled={busy || !ready}>
            {busy ? "Working…" : "Make PDF"}
          </button>
          <p className={styles.hint}>To keep some pages, type them like 1-3, 5.</p>
        </div>
      )}

      <div role="status">
        {error && <p className={styles.error}>{error}</p>}
        {output && (
          <div className={styles.access}>
            <div>
              <h2>Your PDF is ready</h2>
              <p>{plural(output.pages)}. Bookmarks aren’t kept, and form fields may stop working.</p>
            </div>
            <a href={output.url} download={output.name} className={styles.button}>
              Download
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
