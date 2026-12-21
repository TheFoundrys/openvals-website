import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ToolFrame from "../ToolFrame";
import PdfPages from "./PdfPages";

export const metadata: Metadata = pageMetadata("/tools/pdf-pages");

export default function PdfPagesPage() {
  return (
    <ToolFrame title="Merge and split PDFs" lead="Join PDFs, or keep only the pages you need. Your files stay on your device.">
      <PdfPages />
    </ToolFrame>
  );
}
