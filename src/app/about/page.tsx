import Link from "next/link";
import { Activity, FileBadge, ShieldAlert } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TrustedBy from "@/components/TrustedBy";
import FounderLinks from "@/components/FounderLinks";
import { MISSION, VISION } from "@/lib/missionVision";
import styles from "./about.module.css";

const PROBLEMS = [
  "AI is being deployed faster than it is understood.",
  "Models are shipped without knowing how they fail.",
  "Assumptions are replacing validation.",
  "Speed is replacing safety.",
];

const PILLARS = [
  {
    icon: Activity,
    title: "Test",
    text: "Exhaustive evaluation of model benchmarks, accuracy, and performance under extreme edge cases.",
  },
  {
    icon: ShieldAlert,
    title: "Secure",
    text: "Deep security auditing and vulnerability assessments to identify data exposure and architectural risks.",
  },
  {
    icon: FileBadge,
    title: "Validate",
    text: "Audit-grade assurance reports that prove deployment readiness and regulatory alignment.",
  },
];

export default function About() {
  return (
    <>
      <Header />

      <main className={styles.page}>
        <section className={styles.hero}>
          <h1 className={styles.title}>
            The Trust Layer <br />
            <span>for AI Intelligence.</span>
          </h1>
          <p className={styles.lead}>
            Building a world where AI systems are as reliable as they are intelligent. Because trust isn&apos;t built on
            assumptions it&apos;s built on validation.
          </p>
        </section>

        <section className={styles.statements}>
          <div className={styles.statement}>
            <h2>Our mission</h2>
            <p>{MISSION}</p>
          </div>
          <div className={`${styles.statement} ${styles.vision}`}>
            <h2>Our vision</h2>
            <p>{VISION}</p>
          </div>
        </section>

        <TrustedBy compact />

        <section className={`${styles.section} ${styles.why}`}>
          <ul className={styles.problems}>
            {PROBLEMS.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
          <div className={styles.answer}>
            <h2 className={styles.heading}>
              OpenVals was built <br />
              to change that.
            </h2>
            <p className={styles.text}>
              We exist to rigorously test, break, and validate AI systems before they reach the real world. Our team
              sits at the intersection of Cybersecurity, Data Science, and Policy.
            </p>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2 className={styles.heading}>Our Pillars of Trust</h2>
            <p className={styles.text}>The methodology behind the industry&apos;s most rigorous validation framework.</p>
          </div>
          <div className={styles.pillars}>
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <div key={title} className={styles.pillar}>
                <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={`${styles.section} ${styles.founder}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://thefoundrys.com/images/vishwa-new.jpg"
            alt="Vishwanath Akuthota - Founder"
            loading="lazy"
            decoding="async"
            className={styles.photo}
          />
          <div className={styles.founderText}>
            <h2 className={styles.heading}>Vishwanath Akuthota</h2>
            <p className={styles.role}>Founder</p>
            <p className={styles.text}>
              Vishwanath Akuthota is a distinguished deep-tech entrepreneur and AI architect with over 1.5 decades of
              experience in Artificial Intelligence, Machine Learning, and Generative AI. He has been at the forefront
              of building world-class AI products and Large Language Model (LLM) applications. His work is characterized
              by a mission to develop responsible and trustworthy AI systems that align with ethical principles and
              industry standards.
            </p>
            <blockquote className={styles.quote}>
              &quot;Creating valuable products requires an engineering mindset combined with the precision of a
              mathematician. Our mission is to build responsible, ethical, and trustworthy AI that empowers
              humanity.&quot;
            </blockquote>
            <FounderLinks>
              <Link href="/vishwanathakuthota" className={styles.button} style={{ height: 40, padding: "0 18px" }}>
                Show More
              </Link>
            </FounderLinks>
          </div>
        </section>

        <section className={`${styles.section} ${styles.cta}`}>
          <h2 className={styles.heading}>
            Ready to ensure your AI is <br /> as trustworthy as it is smart?
          </h2>
          <a href="/assessment" className={styles.button}>
            Start Your Validation
          </a>
        </section>
      </main>

      <Footer />
    </>
  );
}
