import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import tools from "./tools.module.css";
import styles from "./toolPage.module.css";

/** The page around each tool under /tools */
export default function ToolFrame({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <>
      <Header />
      <main className={tools.page}>
        <Link href="/tools" className={styles.back}>
          <ArrowLeft size={16} aria-hidden="true" /> Tools
        </Link>
        <h1 className={tools.title}>{title}</h1>
        <p className={tools.lead}>{lead}</p>
        {children}
      </main>
      <Footer />
    </>
  );
}
