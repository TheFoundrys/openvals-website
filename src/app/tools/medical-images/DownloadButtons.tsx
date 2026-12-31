"use client";

import { useState, type ReactNode } from "react";
import type { MedicalImage } from "@/lib/tools/medicalImages";
import styles from "./medicalImages.module.css";

/** Longest side of the PNG, enough for a full slide */
const PNG_SIZE = 2000;

/** Slide programs open PNG everywhere; the drawings themselves are SVG */
async function toPng(svg: string): Promise<Blob> {
  const root = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement as unknown as SVGSVGElement;
  const box = root.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number);
  const width = box?.[2] || parseFloat(root.getAttribute("width") ?? "") || 1;
  const height = box?.[3] || parseFloat(root.getAttribute("height") ?? "") || 1;
  const scale = PNG_SIZE / Math.max(width, height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  // Firefox draws nothing without a size on the drawing itself
  if (!box) root.setAttribute("viewBox", `0 0 ${width} ${height}`);
  root.setAttribute("width", String(canvas.width));
  root.setAttribute("height", String(canvas.height));

  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root)], { type: "image/svg+xml" }));
  try {
    const picture = new Image();
    picture.src = url;
    await picture.decode();
    canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  } finally {
    URL.revokeObjectURL(url);
  }
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No PNG"))), "image/png"));
}

function save(blob: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

export default function DownloadButtons({ image, children }: { image: MedicalImage; children?: ReactNode }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const download = async (type: "png" | "svg") => {
    setBusy(true);
    setFailed(false);
    try {
      const response = await fetch(image.url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const svg = await response.text();
      save(type === "png" ? await toPng(svg) : new Blob([svg], { type: "image/svg+xml" }), `${image.file}.${type}`);
    } catch (error) {
      console.error("Image download failed:", error);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.downloads}>
      {(["png", "svg"] as const).map((type) => (
        <button key={type} type="button" disabled={busy} onClick={() => download(type)} aria-label={`Download ${image.name} as ${type.toUpperCase()}`}>
          {type.toUpperCase()}
        </button>
      ))}
      {children}
      {failed && <span role="alert">Couldn&apos;t download. Try again.</span>}
    </div>
  );
}
