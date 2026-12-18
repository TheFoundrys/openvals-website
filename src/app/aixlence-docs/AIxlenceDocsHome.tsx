import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChartNoAxesColumn,
  ClipboardCheck,
  Columns3,
  FileText,
  Gauge,
  Info,
  Landmark,
  Lightbulb,
  ListChecks,
  Map as MapIcon,
  Plug,
  Presentation,
  ShieldCheck,
  Terminal,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import home from "../openvals-docs/DocsHome.module.css";
import { aixlencePagePath, type AIxlenceDocsPageId } from "./aixlenceDocsData";
import { LIFECYCLE } from "./aixlenceDocsPages";
import styles from "./aixlenceDocs.module.css";

type Card = { id: AIxlenceDocsPageId; title: string; text: string; icon: LucideIcon };

const SECTIONS: Array<{ title: string; cards: Card[] }> = [
  {
    title: "Core concepts",
    cards: [
      { id: "six-pillars", title: "The six pillars", text: "The areas AIxLence looks at, and why each matters.", icon: Columns3 },
      { id: "maturity-levels", title: "Maturity levels", text: "The five levels used to rate every statement.", icon: ListChecks },
      { id: "scores-and-gaps", title: "Scores, gaps and risk", text: "What the numbers mean and how to read them.", icon: Gauge },
    ],
  },
  {
    title: "Assessment",
    cards: [
      { id: "assessment", title: "Run the assessment", text: "Rate 36 statements across the six pillars.", icon: ClipboardCheck },
      { id: "evidence", title: "Write good evidence", text: "Notes that let someone else check a rating.", icon: FileText },
      { id: "pillar-summary", title: "Read your results", text: "See your scores, gaps and priorities.", icon: ChartNoAxesColumn },
    ],
  },
  {
    title: "Returns and roadmap",
    cards: [
      { id: "financial-inputs", title: "Financial inputs", text: "The figures behind every return you see.", icon: Wallet },
      { id: "investment-simulator", title: "Investment simulator", text: "Compare returns today with returns at your target.", icon: TrendingUp },
      { id: "roadmap", title: "Use the roadmap", text: "What to fix first, from 30 days to a year.", icon: MapIcon },
    ],
  },
  {
    title: "Share and connect",
    cards: [
      { id: "executive-dashboard", title: "Executive dashboard", text: "Everything leadership needs on one page.", icon: Presentation },
      { id: "openvals-integration", title: "AIxLence and OpenVals", text: "How the two work together.", icon: Plug },
      { id: "openvals-evidence", title: "Use OpenVals results", text: "Support your ratings with real evaluations.", icon: Terminal },
    ],
  },
  {
    title: "Background and reference",
    cards: [
      { id: "about", title: "About AIxLence", text: "Its mission and vision, and who it helps.", icon: Info },
      { id: "use-cases", title: "Use cases", text: "Where an assessment helps most, with an example.", icon: Lightbulb },
      { id: "standards", title: "Standards", text: "The public frameworks behind the approach.", icon: Landmark },
    ],
  },
];

/** The docs front page, laid out like the OpenVals docs one */
export default function AIxlenceDocsHome() {
  return (
    <>
      <section className={home.quickstart}>
        <div className={home.quickstartText}>
          <h2 className={home.quickstartTitle}>Run your first assessment</h2>
          <p>Describe your organisation, rate 36 statements and get your score, your gaps and a roadmap.</p>
          <div className={home.buttons}>
            <Link href={aixlencePagePath("quickstart")} className={home.primary}>
              Get started
            </Link>
            <Link href={aixlencePagePath("six-pillars")} className={home.secondary}>
              See the six pillars
            </Link>
          </div>
        </div>
        <Image
          src="/aixlence/docs/scores-table.webp"
          alt="Current score, target and gap for each pillar in AIxLence"
          width={1104}
          height={434}
          sizes="(min-width: 1101px) 50vw, 100vw"
          className={styles.heroImage}
          priority
        />
      </section>

      <section>
        <h2>How it works</h2>
        <ol className={styles.timeline}>
          {LIFECYCLE.map((stage, i) => (
            <li key={stage.id}>
              <span className={styles.when}>Step {i + 1}</span>
              <h3>
                <Link href={aixlencePagePath(stage.id)}>{stage.name}</Link>
              </h3>
              <p>{stage.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {SECTIONS.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          <div className={home.cards}>
            {section.cards.map(({ id, title, text, icon: Icon }) => (
              <Link key={id} href={aixlencePagePath(id)} className={home.card}>
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                <span className={home.cardTitle}>{title}</span>
                <span className={home.cardText}>{text}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className={home.banner}>
        <ShieldCheck size={20} strokeWidth={1.75} aria-hidden="true" />
        <div>
          <span className={home.cardTitle}>Feature status</span>
          <span className={home.cardText}>What you can use today, and what is still to come.</span>
        </div>
        <Link href={aixlencePagePath("feature-status")} className={home.secondary}>
          See the list <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
