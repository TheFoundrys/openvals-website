"use client";

import { useEffect, useState, type DragEvent } from "react";
import { ImageUp } from "lucide-react";
import styles from "../toolPage.module.css";

type Format = "image/webp" | "image/jpeg";
type Output = { url: string; size: number; width: number; height: number; name: string };

const FORMATS: Array<{ value: Format; label: string; extension: string }> = [
  { value: "image/webp", label: "WebP (smaller)", extension: "webp" },
  { value: "image/jpeg", label: "JPEG (opens everywhere)", extension: "jpg" },
];
const WIDTHS = [0, 2560, 1920, 1280, 800];

const size = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

async function compress(file: File, format: Format, quality: number, maxWidth: number): Promise<Output> {
  const image = await createImageBitmap(file);
  const scale = maxWidth > 0 ? Math.min(1, maxWidth / image.width) : 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("no canvas");
  if (format === "image/jpeg") {
    // JPEG has no transparency
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, format, quality / 100));
  // A browser that can't write the format sends a PNG instead
  if (!blob || blob.type !== format) throw new Error("format");
  const { extension } = FORMATS.find(({ value }) => value === format)!;
  return {
    url: URL.createObjectURL(blob),
    size: blob.size,
    width: canvas.width,
    height: canvas.height,
    name: `${file.name.replace(/\.[^.]+$/, "")}-small.${extension}`,
  };
}

export default function ImageCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<Format>("image/webp");
  const [quality, setQuality] = useState(75);
  const [maxWidth, setMaxWidth] = useState(0);
  const [output, setOutput] = useState<Output | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) return;
    let current = true;
    let made: Output | null = null;
    // Wait until the slider stops moving
    const timer = setTimeout(async () => {
      try {
        const result = await compress(file, format, quality, maxWidth);
        if (!current) return URL.revokeObjectURL(result.url);
        made = result;
        setOutput(result);
        setError("");
      } catch (reason) {
        if (!current) return;
        setOutput(null);
        setError(
          reason instanceof Error && reason.message === "format"
            ? "Your browser can’t make WebP images. Choose JPEG instead."
            : "This file couldn’t be opened as an image.",
        );
      }
    }, 200);
    return () => {
      current = false;
      clearTimeout(timer);
      if (made) URL.revokeObjectURL(made.url);
    };
  }, [file, format, quality, maxWidth]);

  function drop(event: DragEvent) {
    event.preventDefault();
    const dropped = event.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }

  const saved = file && output ? Math.round((1 - output.size / file.size) * 100) : 0;

  return (
    <div className={styles.tool}>
      <label className={styles.drop} onDragOver={(event) => event.preventDefault()} onDrop={drop}>
        <input type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && setFile(event.target.files[0])} />
        <ImageUp size={24} aria-hidden="true" />
        <span>{file ? `${file.name} (${size(file.size)})` : "Choose an image, or drop it here"}</span>
      </label>

      <div className={styles.options}>
        <label className={styles.field}>
          File type
          <select value={format} onChange={(event) => setFormat(event.target.value as Format)}>
            {FORMATS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          Largest width
          <select value={maxWidth} onChange={(event) => setMaxWidth(Number(event.target.value))}>
            {WIDTHS.map((width) => (
              <option key={width} value={width}>
                {width ? `${width} px` : "Keep the same"}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          Quality: {quality}
          <input type="range" min={10} max={95} step={5} value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
        </label>
      </div>

      <div role="status">
        {error && <p className={styles.error}>{error}</p>}
        {file && output && (
          <div className={styles.access}>
            <div>
              <h2>
                {size(output.size)} {saved > 0 ? `(${saved}% smaller)` : "(not smaller than the original)"}
              </h2>
              <p>
                {output.width} × {output.height} px. Location and camera details are removed.
              </p>
            </div>
            <a href={output.url} download={output.name} className={styles.button}>
              Download
            </a>
          </div>
        )}
      </div>
      {output && (
        // A picture made in the browser, which next/image can't load
        // eslint-disable-next-line @next/next/no-img-element
        <img src={output.url} alt="The smaller image" className={styles.preview} />
      )}
    </div>
  );
}
