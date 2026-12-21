import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ToolFrame from "../ToolFrame";
import JsonFormatter from "./JsonFormatter";

export const metadata: Metadata = pageMetadata("/tools/json-formatter");

export default function JsonFormatterPage() {
  return (
    <ToolFrame title="JSON formatter" lead="Check JSON and make it easy to read. It stays in your browser.">
      <JsonFormatter />
    </ToolFrame>
  );
}
