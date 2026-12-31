import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ToolFrame from "../ToolFrame";
import ImageCompressor from "./ImageCompressor";

export const metadata: Metadata = pageMetadata("/tools/image-compressor");

export default function ImageCompressorPage() {
  return (
    <ToolFrame title="Image compressor" lead="Make a photo smaller before you share it. It stays on your device.">
      <ImageCompressor />
    </ToolFrame>
  );
}
