"use client";

import { motion } from "framer-motion";
import { ShieldAlert, Activity, FileBadge, ExternalLink } from "lucide-react";
import styles from "../../components/ui.module.css";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import AmbientGrid from "../../components/AmbientGrid";
import TrustedBy from "../../components/TrustedBy";
import Link from "next/link";

const FADE_UP = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50, damping: 20 } as const },
};

const STAGGER = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

export default function About() {
  return (
    <>
      <Header />

      <main style={{ position: "relative" }}>
        {/* HERO SECTION */}
        <section className={styles.section} style={{ padding: "120px 0 80px", position: "relative" }}>
          <AmbientGrid />
          <motion.div
            initial="hidden"
            animate="show"
            variants={STAGGER}
            className={styles.layoutShell}
            style={{ textAlign: "center", position: "relative", zIndex: 10 }}
          >
            <motion.h1
              variants={FADE_UP}
              style={{ font: "var(--font-display-large)", marginBottom: "32px" }}
            >
              The Trust Layer <br />
              <span style={{ color: "var(--accent)" }}>for AI Intelligence.</span>
            </motion.h1>
            <motion.p
              variants={FADE_UP}
              style={{ fontSize: "var(--font-size-heading-medium)", color: "var(--text-muted)", maxWidth: "800px", margin: "0 auto" }}
            >
              Building a world where AI systems are as reliable as they are intelligent.
              Because trust isn&apos;t built on assumptions it&apos;s built on validation.
            </motion.p>
          </motion.div>
        </section>

        <TrustedBy />

        {/* NARRATIVE SPLIT */}
        <section className={styles.section} style={{ backgroundColor: "var(--secondary-bg)", padding: "100px 0" }}>
          <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "60px", alignItems: "center" }}>
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={STAGGER}
              style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            >
              {[
                "AI is being deployed faster than it is understood.",
                "Models are shipped without knowing how they fail.",
                "Assumptions are replacing validation.",
                "Speed is replacing safety."
              ].map((text, i) => (
                <motion.div key={i} variants={FADE_UP} style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: "var(--font-size-body-large)", fontWeight: 500 }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--accent-fill)" }} />
                  {text}
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={FADE_UP}
              style={{ padding: "40px", borderLeft: "2px solid var(--accent)", background: "rgba(96, 165, 250, 0.03)" }}
            >
              <h2 style={{ font: "var(--font-display-medium)", marginBottom: "24px" }}>
                OpenVals was built <br />to change that.
              </h2>
              <p style={{ fontSize: "var(--font-size-body-large)", color: "var(--text-muted)", lineHeight: 1.6 }}>
                We exist to rigorously test, break, and validate AI systems before they reach the real world.
                Our team sits at the intersection of Cybersecurity, Data Science, and Policy.
              </p>
            </motion.div>
          </div>
        </section>

        {/* PILLARS OF VALIDATION */}
        <section className={styles.section} style={{ padding: "100px 0" }}>
          <div className="container">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={STAGGER}
              style={{ textAlign: "center", marginBottom: "60px" }}
            >
              <motion.h2 variants={FADE_UP} className={styles.sectionTitleHighlighted} style={{ font: "var(--font-display-medium)" }}>Our Pillars of Trust</motion.h2>
              <motion.p variants={FADE_UP} style={{ margin: "0 auto", maxWidth: "600px" }}>The methodology behind the industry&apos;s most rigorous validation framework.</motion.p>
            </motion.div>

            <motion.div
              className={styles.grid}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={STAGGER}
            >
              {[
                {
                  icon: Activity,
                  title: "Test",
                  desc: "Exhaustive evaluation of model benchmarks, accuracy, and performance under extreme edge cases."
                },
                {
                  icon: ShieldAlert,
                  title: "Secure",
                  desc: "Deep security auditing and vulnerability assessments to identify data exposure and architectural risks."
                },
                {
                  icon: FileBadge,
                  title: "Validate",
                  desc: "Audit-grade assurance reports that prove deployment readiness and regulatory alignment."
                }
              ].map((pillar, i) => (
                <motion.div key={i} className={styles.card} variants={FADE_UP} style={{ textAlign: "center" }}>
                  <pillar.icon size={40} style={{ margin: "0 auto 24px", color: "var(--accent)" }} />
                  <h3>{pillar.title}</h3>
                  <p>{pillar.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* FOUNDER PROFILE */}
        <section className={styles.section} style={{ backgroundColor: "var(--secondary-bg)", padding: "100px 0" }}>
          <div className="container">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={STAGGER}
              style={{ display: "flex", flexDirection: "column", gap: "80px" }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", gap: "60px", alignItems: "center" }}>
                <motion.div variants={FADE_UP} style={{ position: "relative", borderRadius: "24px", overflow: "hidden", aspectRatio: "4/5", width: "100%", maxWidth: "400px", flex: "0 0 auto" }}>
                  <img src="https://thefoundrys.com/images/vishwa-new.jpg" alt="Vishwanath Akuthota - Founder" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </motion.div>

                <motion.div variants={FADE_UP} style={{ display: "flex", flexDirection: "column", gap: "24px", textAlign: "left", alignItems: "flex-start", flex: "1 1 500px", minWidth: "min(100%, 300px)" }}>
                  <div>
                    <h2 style={{ font: "var(--font-display-medium)", marginBottom: "8px" }}>Vishwanath Akuthota</h2>
                    <p style={{ fontSize: "var(--font-size-heading-medium)", color: "var(--accent)", fontWeight: 500 }}>Founder</p>
                  </div>

                  <p style={{ fontSize: "var(--font-size-body-large)", color: "var(--text-muted)", lineHeight: 1.6, textAlign: "left", maxWidth: "800px" }}>
                    Vishwanath Akuthota is a distinguished deep-tech entrepreneur and Al
                    architect with over 1.5 decades of experience in Artificial Intelligence,
                    Machine Learning, and Generative Al. He has been at the forefront of
                    building world-class Al products and Large Language Model (LLM)
                    applications. His work is characterized by a mission to develop
                    responsible and trustworthy Al systems that align with ethical principles
                    and industry standards.
                  </p>

                  {/* <p style={{ fontSize: "var(--font-size-body-large)", color: "var(--text-muted)", lineHeight: 1.6, textAlign: "justify", maxWidth: "800px" }}>
                    His work is characterized by a mission to develop responsible and trustworthy AI systems that align with ethical principles and industry standards.
                  </p> */}

                  <blockquote style={{ fontSize: "var(--font-size-heading-medium)", fontStyle: "italic", borderLeft: "4px solid var(--accent)", paddingLeft: "24px", margin: "16px 0", color: "var(--text-main)", textAlign: "left" }}>
                    &quot;Creating valuable products requires an engineering mindset combined with the precision of a mathematician. Our mission is to build responsible, ethical, and trustworthy AI that empowers humanity.&quot;
                  </blockquote>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "16px", alignItems: "flex-start" }}>
                    <div className={styles.founderActions}>
                      <a href="https://www.linkedin.com/in/vishwanathakuthota/" target="_blank" rel="noopener noreferrer" className={styles.founderAction}>
                        <img src="/logos/linkedin.svg" alt="" aria-hidden="true" className={styles.founderActionIcon} /> LinkedIn <ExternalLink size={13} />
                      </a>
                      <a href="https://x.com/Vishakuthota" target="_blank" rel="noopener noreferrer" className={styles.founderAction}>
                        X (Twitter) <ExternalLink size={13} />
                      </a>
                      <a href="https://github.com/vishwanathakuthota" target="_blank" rel="noopener noreferrer" className={styles.founderAction}>
                        <img src="/logos/github.svg" alt="" aria-hidden="true" className={`${styles.founderActionIcon} ${styles.founderActionIconInvert}`} /> GitHub <ExternalLink size={13} />
                      </a>
                      <a href="https://www.researchgate.net/profile/Vishwanath-Akuthota" target="_blank" rel="noopener noreferrer" className={styles.founderAction}>
                        <img src="/logos/researchgate.png" alt="RG" className={`${styles.founderActionIconAuto} ${styles.founderActionIconInvert}`} /> ResearchGate <ExternalLink size={13} />
                      </a>
                      <a href="https://scholar.google.com/citations?user=RBRXfMkAAAAJ&hl=en" target="_blank" rel="noopener noreferrer" className={styles.founderAction}>
                        <img src="/logos/google-scholar.svg" alt="" aria-hidden="true" className={styles.founderActionIcon} /> Google Scholar <ExternalLink size={13} />
                      </a>
                      <Link href="/vishwanathakuthota" className={`${styles.founderAction} ${styles.founderActionPrimary}`}>
                        Show More
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </div>


            </motion.div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className={styles.section} style={{ backgroundColor: "var(--text-main)", color: "var(--primary-bg)", textAlign: "center", padding: "120px 0" }}>
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={STAGGER}
            className={styles.layoutShell}
          >
            <motion.h2 variants={FADE_UP} style={{ color: "var(--primary-bg)", font: "var(--font-display-medium)", marginBottom: "32px" }}>
              Ready to ensure your AI is <br /> as trustworthy as it is smart?
            </motion.h2>
            <motion.div variants={FADE_UP}>
              <a href="/assessment" className={`${styles.button} ${styles.primary}`} style={{ backgroundColor: "var(--accent-fill)", borderColor: "var(--accent)", color: "#fff" }}>
                Start Your Validation
              </a>
            </motion.div>
          </motion.div>
        </section>
      </main>

      <Footer />
    </>
  );
}
