import Link from "next/link";
import { Check } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SIGNUP_URL } from "@/lib/account/appAuth";
import styles from "./pricing.module.css";

const PLANS = [
  {
    name: "Community",
    price: "Free",
    text: "The full validation toolkit for exploring and testing before production.",
    cta: { label: "Start free", href: SIGNUP_URL, external: true },
    features: [
      "OpenVals Index and public leaderboard",
      "Model registry with DRS scores (limited models)",
      "Community validation suites and Use Case Advisor",
      "A summary of the evidence for each run",
      "1 seat, sign up yourself",
    ],
    note: "Commercial production use needs our approval.",
  },
  {
    name: "Scale",
    price: "Licensed per team or deployment",
    text: "For teams that have to show evidence and meet regulations.",
    cta: { label: "Book a demo", href: "/book-a-demo", external: false },
    features: [
      "Everything in Community",
      "Unlimited models, compare and regression gates",
      "EU AI Act, NIST AI RMF and ISO 42001 mapping",
      "Evidence packs to export, with a full audit trail",
      "CI/CD integrations and team workspaces",
    ],
    note: "In progress: dedicated validation workers and scheduled benchmark refresh.",
  },
  {
    name: "Enterprise",
    price: "Priced for your environment",
    text: "For private deployment, attack testing and company sign-in.",
    cta: { label: "Contact sales", href: "/contact", external: false },
    features: [
      "Everything in Scale",
      "RedShield attack and red-team tests",
      "VPC, on-prem or private cloud",
      "SSO / SAML, SCIM and custom control frameworks",
      "Priority support, SLA and your own success engineer",
    ],
    note: "In progress: air-gapped evidence vault and cross-region audit replication.",
  },
];

const COMPARE = [
  {
    title: "Benchmarks and models",
    community: "OpenVals Index, public leaderboards and DRS for core models",
    scale: "Unlimited models and model compare",
    enterprise: "Private benchmark lanes and custom weightings",
  },
  {
    title: "Validation runs",
    community: "Community suites with a monthly run limit, one model at a time",
    scale: "All suites, CI/CD gates, regression baselines and a shared team run limit",
    enterprise: "Unlimited runs, custom tests and production SLO enforcement",
  },
  {
    title: "Evidence and compliance",
    community: "Run summaries and basic export",
    scale: "Evidence packs mapped to frameworks, audit trails and policy tags",
    enterprise: "Highest-assurance controls and custom attestations",
  },
  {
    title: "Security",
    community: "Policy checks and guardrail templates",
    scale: "Security and attack suites, metered beyond the plan limit where it applies",
    enterprise: "RedShield ML guardrails with your own model, and red-team runs",
  },
  {
    title: "Integrations",
    community: "Web app, read access to the API and manual runs",
    scale: "Webhooks, GitHub and GitLab gates, and the workspace API",
    enterprise: "Enterprise routing, HMAC-signed events and admin APIs",
  },
  {
    title: "Sign-in and access",
    community: "Email sign-in, one seat and API keys",
    scale: "Teams and roles",
    enterprise: "SSO / SAML and SCIM",
  },
  {
    title: "Deployment",
    community: "OpenVals cloud (shared)",
    scale: "Your own tenant, or a hybrid connection to your VPC",
    enterprise: "Private, on-prem or air-gapped",
  },
];

export default function PricingPage() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <header>
          <h1 className={styles.title}>Start free. Pay when your team needs more.</h1>
          <p className={styles.lead}>You pay for a licence, with no extra charge per run on included gates.</p>
        </header>

        <section className={styles.plans} id="editions" aria-label="Plans">
          {PLANS.map((plan) => (
            <article key={plan.name} className={styles.plan}>
              <h2 className={styles.planName}>{plan.name}</h2>
              <p className={styles.price}>{plan.price}</p>
              <p className={styles.planText}>{plan.text}</p>
              <Link
                href={plan.cta.href}
                className={styles.button}
                {...(plan.cta.external && { target: "_blank", rel: "noopener noreferrer" })}
              >
                {plan.cta.label}
              </Link>
              <ul className={styles.features}>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={18} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <p className={styles.note}>{plan.note}</p>
            </article>
          ))}
        </section>

        <section className={styles.section}>
          <h2 className={styles.heading}>Compare plans</h2>
          <p className={styles.headingText}>Each plan includes everything in the one before it.</p>
          <table className={styles.table}>
            <thead>
              <tr>
                <td />
                <th scope="col">Community</th>
                <th scope="col">Scale adds</th>
                <th scope="col">Enterprise adds</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((row) => (
                <tr key={row.title}>
                  <th scope="row">{row.title}</th>
                  <td data-plan="Community">{row.community}</td>
                  <td data-plan="Scale adds">{row.scale}</td>
                  <td data-plan="Enterprise adds">{row.enterprise}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className={styles.help}>
          <div>
            <h2 className={styles.heading}>Not sure which plan fits?</h2>
            <p className={styles.headingText}>Tell us how you would use OpenVals and we will tell you the plan and the terms.</p>
          </div>
          <div className={styles.helpActions}>
            <Link href="/book-a-demo" className={styles.button}>
              Book a demo
            </Link>
            <Link href="/contact" className={`${styles.button} ${styles.quiet}`}>
              Contact us
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
