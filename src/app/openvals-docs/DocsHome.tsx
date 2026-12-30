import Link from "next/link";
import {
  ArrowRight,
  // ArrowUpRight,
  BookOpen,
  Bot,
  Boxes,
  ChartNoAxesColumn,
  Database,
  Download,
  FileText,
  // FlaskConical,
  Gauge,
  ListChecks,
  Plug,
  ScanSearch,
  Server,
  ShieldCheck,
  Terminal,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import CopyableCodeBlock from "./CopyableCodeBlock";
import { pagePath, type DocsPageId } from "./docsData";
import styles from "./DocsHome.module.css";

// const PLAYGROUND_URL = "https://playground.openvalidations.com";

const QUICKSTART = `pip install openvals
openvals doctor
openvals trust-advisor \\
  --problem "Describe the AI use case here" \\
  --benchmark --mode quick --explain`;

type Card = { id: DocsPageId; title: string; text: string; icon: LucideIcon };

const SECTIONS: Array<{ title: string; cards: Card[] }> = [
  {
    title: "Start building",
    cards: [
      { id: "quickstart", title: "Quickstart", text: "Go from install to a trust verdict in six steps.", icon: Terminal },
      // { id: "playground", title: "Playground", text: "Try the OpenVals APIs in your browser.", icon: FlaskConical },
      { id: "installation", title: "Install", text: "Install the command line tool and check that it works.", icon: Download },
      { id: "why-openvals", title: "Why OpenVals", text: "What it checks that ordinary benchmarks miss.", icon: BookOpen },
    ],
  },
  {
    title: "Measure trust",
    cards: [
      { id: "drs", title: "Decision Reliability Score", text: "One score for how far a model can be trusted.", icon: Gauge },
      { id: "metrics", title: "Metrics guide", text: "What each metric means and what a good value is.", icon: ChartNoAxesColumn },
      { id: "benchmarking", title: "Multi-model benchmarking", text: "Compare models under the same conditions.", icon: Boxes },
    ],
  },
  {
    title: "Discover and monitor",
    cards: [
      { id: "ai-discovery", title: "AI discovery", text: "See which AI tools and models a project uses.", icon: ScanSearch },
      { id: "mcp-discovery", title: "MCP servers", text: "Find MCP servers and check that they respond.", icon: Server },
      { id: "agent-monitoring", title: "Agent monitoring", text: "Follow your agents while they work.", icon: Bot },
      { id: "rag-discovery", title: "RAG pipelines", text: "Describe your pipelines and check retrieval.", icon: Database },
      { id: "rag-evaluation", title: "RAG evaluation", text: "Test retrieval and answers on your own documents.", icon: ListChecks },
    ],
  },
  {
    title: "Use the platform",
    cards: [
      { id: "use-case-advisor", title: "Use Case Advisor", text: "Describe a use case and get recommended models.", icon: Workflow },
      { id: "integrations", title: "Integrations", text: "Connect model registries, code, data and providers.", icon: Plug },
      { id: "reporting", title: "Executive reporting", text: "Turn results into reports for decision makers.", icon: FileText },
    ],
  },
];

/** The docs front page: a quickstart panel, then cards into each section */
export default function DocsHome() {
  return (
    <>
      <section className={styles.quickstart}>
        <div className={styles.quickstartText}>
          <h2 className={styles.quickstartTitle}>Developer quickstart</h2>
          <p>Install OpenVals, check your setup and run your first trust evaluation from the terminal.</p>
          <div className={styles.buttons}>
            <Link href={pagePath("quickstart")} className={styles.primary}>
              Get started
            </Link>
            {/* <a href={PLAYGROUND_URL} target="_blank" rel="noopener noreferrer" className={styles.secondary}>
              Open Playground <ArrowUpRight size={14} aria-hidden="true" />
            </a> */}
          </div>
        </div>
        <div className={styles.quickstartCode}>
          <CopyableCodeBlock>{QUICKSTART}</CopyableCodeBlock>
        </div>
      </section>

      {SECTIONS.map((section) => (
        <section key={section.title} className={styles.section}>
          <h2>{section.title}</h2>
          <div className={styles.cards}>
            {section.cards.map(({ id, title, text, icon: Icon }) => (
              <Link key={id} href={pagePath(id)} className={styles.card}>
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                <span className={styles.cardTitle}>{title}</span>
                <span className={styles.cardText}>{text}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className={styles.banner}>
        <ShieldCheck size={20} strokeWidth={1.75} aria-hidden="true" />
        <div>
          <span className={styles.cardTitle}>Case studies</span>
          <span className={styles.cardText}>Five open research studies on AI evaluation, with methods and evidence you can check.</span>
        </div>
        <Link href={pagePath("case-studies")} className={styles.secondary}>
          Read the studies <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
