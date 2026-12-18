import JsonLdScript from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/structuredData";
import { AIxlenceDocsContent } from "./AIxlenceDocsContent";

export default function AIxlenceDocsPage() {
  return (
    <>
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "AIxLence Docs", path: "/aixlence-docs" },
        ])}
      />
      <AIxlenceDocsContent pageId="overview" />
    </>
  );
}
