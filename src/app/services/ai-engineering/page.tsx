"use client";

import { motion } from "framer-motion";
import { 
  Cpu, 
  Settings, 
  Workflow, 
  Puzzle, 
  CheckCircle2, 
  Zap,
  Terminal
} from "lucide-react";
import styles from "../../../components/ui.module.css";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import AmbientGrid from "../../../components/AmbientGrid";
import Link from "next/link";

const FADE_UP = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 40 } }
} as const;

const STAGGER = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
} as const;

export default function AIEngineeringPage() {
  const whatWeDo = [
    { icon: Cpu, title: "Model Development", desc: "Design and train machine learning and deep learning models tailored to your use cases." },
    { icon: Settings, title: "Model Deployment", desc: "Deploy models into production using robust architectures and APIs." },
    { icon: Workflow, title: "MLOps & Automation", desc: "Implement CI/CD pipelines for continuous training, monitoring, and optimization." },
    { icon: Puzzle, title: "System Integration", desc: "Integrate AI seamlessly into existing business systems and workflows." }
  ];

  return (
    <>
      <Header />
      <main style={{ background: "var(--primary-bg)", minHeight: "100vh" }}>
        
        {/* HERO SECTION */}
        <section className={styles.section} style={{ paddingTop: "80px", paddingBottom: "60px", position: "relative" }}>
          <AmbientGrid />
          <motion.div initial="hidden" animate="show" variants={STAGGER} className={styles.layoutShell} style={{ textAlign: "center", position: "relative", zIndex: 10 }}>
            <motion.h1 variants={FADE_UP} style={{ 
              font: "var(--font-display-large)", 
              letterSpacing: "-0.02em",
              marginBottom: "20px",
              color: "var(--text-main)"
            }}>
              AI/ML <span style={{ fontWeight: 500 }}>Engineering.</span><br />
              <span style={{ color: "var(--accent)", fontWeight: 500 }}>Transform Ideas into Systems.</span>
            </motion.h1>

            <motion.p variants={FADE_UP} style={{ 
              fontSize: "var(--font-size-heading-medium)", 
              color: "var(--text-muted)", 
              lineHeight: 1.6, 
              maxWidth: "700px", 
              margin: "0 auto 32px" 
            }}>
              Build scalable, production-ready AI systems that deliver real business impact.
            </motion.p>

            <motion.div variants={FADE_UP}>
              <Link href="/apply" className={`${styles.button} ${styles.primary}`}>
                Get Started &rarr;
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* OVERVIEW SECTION */}
        <section className={styles.section} style={{ background: "var(--secondary-bg)", borderTop: "1px solid var(--border)" }}>
          <div style={{ maxWidth: "1000px", margin: "0 auto", textAlign: "center" }}>
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={STAGGER}>
              <motion.h2 variants={FADE_UP} style={{ font: "var(--font-display-medium)", marginBottom: "24px" }}>Overview</motion.h2>
              <motion.p variants={FADE_UP} style={{ fontSize: "var(--font-size-body-large)", color: "var(--text-muted)", lineHeight: 1.8, marginBottom: "32px" }}>
                AI Engineering focuses on designing, developing, and deploying AI models into real-world applications. 
                It bridges the gap between experimentation and production, ensuring your solutions are:
              </motion.p>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "16px" }}>
                {["Scalable", "Reliable", "Maintainable", "Business-ready"].map((text, i) => (
                  <motion.div key={i} variants={FADE_UP} style={{ padding: "12px 24px", background: "var(--primary-bg)", borderRadius: "100px", border: "1px solid var(--border)", fontWeight: 500, fontSize: "var(--font-size-body-medium)" }}>
                    {text}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* WHAT WE DO */}
        <section className={styles.section}>
          <div className={styles.layoutShell}>
            <h2 style={{ font: "var(--font-display-medium)", textAlign: "center", marginBottom: "48px" }}>What We Do</h2>
            <div className={styles.grid} style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
              {whatWeDo.map((item, i) => (
                <div key={i} style={{ padding: "32px", background: "var(--secondary-bg)", borderRadius: "20px", border: "1px solid var(--border)", position: "relative" }}>
                   <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "rgba(37, 99, 235, 0.12)", display: "grid", placeItems: "center", color: "var(--accent)", marginBottom: "20px" }}>
                     <item.icon size={24} strokeWidth={2.5} />
                   </div>
                   <h3 style={{ font: "var(--font-heading-medium)", marginBottom: "12px" }}>{item.title}</h3>
                   <p style={{ color: "var(--text-muted)", fontSize: "var(--font-size-body-large)", lineHeight: 1.6 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CAPABILITIES & OUTCOMES */}
        <section className={styles.section} style={{ background: "var(--secondary-bg)" }}>
          <div className={styles.layoutShell} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px" }}>
            <div style={{ padding: "40px", background: "var(--primary-bg)", borderRadius: "24px", border: "1px solid var(--border)" }}>
              <h3 style={{ font: "var(--font-heading-medium)", marginBottom: "24px", display: "flex", alignItems: "center", gap: "10px" }}>
                <Terminal size={24} color="var(--accent)" /> Key Capabilities
              </h3>
              <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "16px" }}>
                {[
                  "Machine Learning & Deep Learning",
                  "NLP & Generative AI (LLMs)",
                  "Computer Vision",
                  "Recommendation Systems",
                  "AI APIs & Microservices"
                ].map((cap, i) => (
                  <li key={i} style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "var(--font-size-body-large)", color: "var(--text-muted)" }}>
                    <CheckCircle2 color="var(--accent)" size={18} /> {cap}
                  </li>
                ))}
              </ul>
            </div>
            <div style={{ padding: "40px", background: "var(--primary-bg)", borderRadius: "24px", border: "1px solid var(--border)" }}>
              <h3 style={{ font: "var(--font-heading-medium)", marginBottom: "24px", display: "flex", alignItems: "center", gap: "10px" }}>
                <Zap size={24} color="var(--accent)" /> Outcomes
              </h3>
              <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "16px" }}>
                {[
                  "Faster AI deployment cycles",
                  "Scalable AI infrastructure",
                  "Reduced operational overhead",
                  "Production-grade AI systems"
                ].map((out, i) => (
                  <li key={i} style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "var(--font-size-body-large)", color: "var(--text-muted)" }}>
                    <CheckCircle2 color="var(--accent)" size={18} /> {out}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* USE CASES */}
        <section className={styles.section}>
          <div className={styles.layoutShell}>
            <h2 style={{ font: "var(--font-display-medium)", textAlign: "center", marginBottom: "48px" }}>Use Cases</h2>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "16px" }}>
              {[
                "Chatbots & Virtual Assistants",
                "Fraud Detection Systems",
                "Predictive Maintenance",
                "Personalized Recommendations"
              ].map((domain, i) => (
                <div key={i} style={{ padding: "20px 32px", background: "var(--secondary-bg)", border: "1px solid var(--border)", borderRadius: "12px", fontWeight: 500 }}>
                  {domain}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className={styles.section} style={{ background: "var(--accent-fill)", color: "#fff", textAlign: "center" }}>
           <div style={{ maxWidth: "800px", margin: "0 auto" }}>
              <h2 style={{ font: "var(--font-display-medium)", marginBottom: "20px", color: "#fff" }}>Ready to deploy production-grade AI?</h2>
              <p style={{ fontSize: "var(--font-size-body-large)", marginBottom: "32px", color: "#fff" }}>
                Let&apos;s build the future of your business together.
              </p>
              <Link href="/apply" className={styles.button} style={{ background: "#fff", color: "var(--accent-fill)", fontWeight: 500 }}>
                Start Your Project Now
              </Link>
           </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
