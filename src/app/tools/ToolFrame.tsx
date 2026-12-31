import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import tools from "./tools.module.css";
import styles from "./toolPage.module.css";

type Props = { title: string; lead: string; back?: { href: string; label: string }; children: ReactNode };

/** The page around each tool under /tools */
export default function ToolFrame({ title, lead, back = { href: "/tools", label: "Tools" }, children }: Props) {
  return (
    <>
      <Header />
      <main className={tools.page}>
        <Link href={back.href} className={styles.back}>
          <ArrowLeft size={16} aria-hidden="true" /> {back.label}
        </Link>
        <h1 className={tools.title}>{title}</h1>
        {lead && <p className={tools.lead}>{lead}</p>}
        {children}
      </main>
      <Footer />
    </>
  );
}
