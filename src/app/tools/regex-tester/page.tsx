import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ToolFrame from "../ToolFrame";
import RegexTester from "./RegexTester";

export const metadata: Metadata = pageMetadata("/tools/regex-tester");

export default function RegexTesterPage() {
  return (
    <ToolFrame title="Regex tester" lead="Try a JavaScript regular expression on your own text and see what it matches.">
      <RegexTester />
    </ToolFrame>
  );
}
