import Link from "next/link";
import { Plus } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AIxlenceWorkspaceTour from "./AIxlenceWorkspaceTour";
import styles from "./aixlence.module.css";

const STEPS = [
  {
    title: "Organisation profile",
    text: "Tell us your industry, size, AI stage and planned investment.",
    result: "You get a baseline for your assessment",
  },
  {
    title: "Assessment",
    text: "Score 36 capability statements, backed by evidence, across six pillars.",
    result: "You get an audit-ready record",
  },
  {
    title: "Pillar summary",
    text: "See your maturity from 0 to 100 and where the gaps are.",
    result: "You get a radar chart and gap list",
  },
  {
    title: "Roadmap",
    text: "Turn the gaps into ordered work, starting with the first 30 days.",
    result: "You get a phased action plan",
  },
  {
    title: "Investment simulator",
    text: "Estimate returns, adjusted for how ready you really are.",
    result: "You get a risk-adjusted ROI forecast",
  },
  {
    title: "Executive dashboard",
    text: "Share one summary, with each gap matched to a service that closes it.",
    result: "You get a board-ready report",
  },
];

const PILLARS = [
  {
    title: "Strategy & Leadership",
    text: "Executive support, strategic alignment and risk posture.",
    checks: [
      "Documented AI vision and roadmap",
      "Active executive sponsorship and funding oversight",
      "Business-aligned KPIs and ROI criteria",
      "AI governance board and policies",
      "AI risk identification and appetite",
    ],
  },
  {
    title: "Data Readiness",
    text: "Data governance, quality, security and usage boundaries.",
    checks: [
      "Data ownership and stewardship across units",
      "Data quality and cleansing standards",
      "Sensitive data classification (PII, IP, financial)",
      "Role-based access and egress controls",
      "Data drift and pipeline monitoring",
    ],
  },
  {
    title: "AI Model Validation",
    text: "Evaluation methods, drift checks and output benchmarking.",
    checks: [
      "Multi-model benchmarking before deployment",
      "Business-aligned accuracy and recall metrics",
      "Hallucination and bias detection",
      "Human-in-the-loop checkpoints",
      "Adversarial stress tests on real scenarios",
    ],
  },
  {
    title: "AI Security",
    text: "Protection against injection attacks, data leaks and model exploits.",
    checks: [
      "Prompt injection and jailbreak testing",
      "Automated red teaming",
      "Model inversion and training data leak defences",
      "Secured API gateways and endpoints",
      "Continuous AI security monitoring",
    ],
  },
  {
    title: "Compliance & Governance",
    text: "Audit readiness, documentation and regulatory compliance.",
    checks: [
      "AI usage and access policies",
      "Auditable automated decisions",
      "Model cards and lineage documents",
      "Alignment with the EU AI Act, NIST AI RMF and ISO 42001",
      "Regular internal and external audits",
    ],
  },
  {
    title: "Operations & Monitoring",
    text: "Live model tracking, logging, rollbacks and incident handling.",
    checks: [
      "Model drift and concept decay detection",
      "Latency, token cost and throughput tracking",
      "Automated fallback and rollback",
      "Central AI incident reporting",
      "Recurring risk reassessments",
    ],
  },
];

const LEVELS = [
  { name: "Absent", text: "No repeatable capability exists." },
  { name: "Reactive", text: "Ad hoc, informal, manual efforts." },
  { name: "Defined", text: "Documented and repeatable in primary teams." },
  { name: "Managed", text: "Measured and governed across the enterprise." },
  { name: "Optimized", text: "Continuously improved and self-healing." },
];

const PROBLEMS = [
  { title: "Shadow AI", text: "Teams use AI tools nobody has checked, with no control over access or where data goes." },
  { title: "Stuck pilots", text: "Good prototypes never ship, because nobody agreed what “good enough” means." },
  { title: "Compliance risk", text: "The EU AI Act, NIST AI RMF and ISO 42001 ask for decisions you can audit." },
  { title: "Unclear returns", text: "Money goes into AI without knowing which work will pay back." },
];

function Actions() {
  return (
    <div className={styles.actions}>
      <Link href="/assessment" className={styles.primary}>
        Start the assessment
      </Link>
      <Link href="/book-a-demo" className={styles.secondary}>
        Book a walkthrough
      </Link>
    </div>
  );
}

export default function AIxlenceContent() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.heroText}>
            <h1 className={styles.title}>Know how ready you are for AI</h1>
            <p className={styles.lead}>
              AIxLence scores your organisation on six pillars, shows the gaps, and gives you a roadmap to close them.
            </p>
            <Actions />
          </div>
          <AIxlenceWorkspaceTour />
        </section>

        <section className={styles.section} id="overview">
          <h2 className={styles.heading}>What it fixes</h2>
          <ul className={styles.problems}>
            {PROBLEMS.map((problem) => (
              <li key={problem.title}>
                <h3 className={styles.itemTitle}>{problem.title}</h3>
                <p className={styles.itemText}>{problem.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} id="how-it-works">
          <h2 className={styles.heading}>How it works</h2>
          <ol className={styles.steps}>
            {STEPS.map((step, i) => (
              <li key={step.title} className={styles.step}>
                <h3 className={styles.itemTitle}>
                  {i + 1}. {step.title}
                </h3>
                <p className={styles.itemText}>{step.text}</p>
                <p className={styles.result}>{step.result}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${styles.section} ${styles.split}`} id="pillars">
          <div>
            <h2 className={styles.heading}>The six pillars</h2>
            <p className={styles.intro}>Each pillar has six statements to score. Open one to see what it looks at.</p>
          </div>
          <div className={styles.pillars}>
            {PILLARS.map((pillar) => (
              <details key={pillar.title} className={styles.pillar}>
                <summary>
                  <span>
                    <span className={styles.pillarTitle}>{pillar.title}</span>
                    <span className={styles.pillarText}>{pillar.text}</span>
                  </span>
                  <Plus size={20} aria-hidden="true" />
                </summary>
                <ul>
                  {pillar.checks.map((check) => (
                    <li key={check}>{check}</li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.section} id="maturity-model">
          <h2 className={styles.heading}>Five levels of maturity</h2>
          <p className={styles.intro}>Every statement is scored from 1 to 5, on evidence rather than intentions.</p>
          <ol className={styles.levels}>
            {LEVELS.map((level, i) => (
              <li key={level.name} className={styles.level}>
                <span className={styles.bar} aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className={styles.itemTitle}>{level.name}</h3>
                  <p className={styles.itemText}>{level.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.cta}>
          <h2 className={styles.heading}>See where you stand</h2>
          <p className={styles.intro}>Take the assessment and get your scorecard, your gaps and your roadmap.</p>
          <Actions />
        </section>
      </main>
      <Footer />
    </>
  );
}
