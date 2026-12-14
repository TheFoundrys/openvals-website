"use client";

import { motion } from "framer-motion";
import { GraduationCap, Map, Target, Users, CheckCircle } from "lucide-react";
import styles from "../../../components/ui.module.css";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import AmbientGrid from "../../../components/AmbientGrid";
import Link from "next/link";

const FADE_UP = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50 } }
} as const;

const STAGGER = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
} as const;

export default function OptGradPage() {
  return (
    <>
      <Header />
      <main style={{ background: "var(--primary-bg)", minHeight: "100vh" }}>
        <section className={styles.section} style={{ paddingTop: "140px", position: "relative" }}>
          <AmbientGrid />
          <motion.div initial="hidden" animate="show" variants={STAGGER} className={styles.layoutShell} style={{ position: "relative", zIndex: 1 }}>
            
            <div style={{ maxWidth: "800px", marginBottom: "80px" }}>
              <motion.div variants={FADE_UP} style={{ color: "var(--accent)", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px", fontWeight: "500", textTransform: "uppercase", fontSize: "var(--font-size-body-medium)", letterSpacing: "0.1em" }}>
                <GraduationCap size={20} /> AI EDUCATION
              </motion.div>
              <motion.h1 variants={FADE_UP} style={{ font: "var(--font-display-large)", marginBottom: "32px" }}>
                Opt<span style={{ color: "var(--accent)" }}>Grad</span>.
              </motion.h1>
              <motion.p variants={FADE_UP} style={{ fontSize: "var(--font-size-heading-medium)", color: "var(--text-muted)", lineHeight: 1.6 }}>
                AI-powered personalized learning platform for rapid upskilling and career roadmap optimization.
              </motion.p>
            </div>

            <h2 className="sr-only">Highlights</h2>
            <div className={styles.grid} style={{ gap: "32px" }}>
              {[
                { 
                  icon: Map, 
                  title: "Personalized Roadmaps", 
                  desc: "Generate custom learning paths based on your current skills and target career goals with AI-driven gap analysis." 
                },
                { 
                  icon: Target, 
                  title: "Focused Upskilling", 
                  desc: "Dynamic content delivery optimized for your learning style and pace to maximize information retention." 
                },
                { 
                  icon: Users, 
                  title: "Skill Certification", 
                  desc: "Earn valid credentials and prove your expertise through AI-proctored assessments and project-based validation." 
                }
              ].map((item, i) => (
                <motion.div key={i} variants={FADE_UP} className={styles.card} style={{ backgroundColor: "rgba(255,255,255,0.02)" }}>
                  <div style={{ color: "var(--accent)", marginBottom: "24px" }}><item.icon size={40} /></div>
                  <h3 style={{ font: "var(--font-heading-medium)", marginBottom: "16px" }}>{item.title}</h3>
                  <p style={{ color: "var(--text-muted)", fontSize: "var(--font-size-body-large)", lineHeight: "1.6" }}>{item.desc}</p>
                </motion.div>
              ))}
            </div>

            <div style={{ marginTop: "120px" }}>
              <motion.h2 variants={FADE_UP} style={{ font: "var(--font-display-medium)", marginBottom: "40px" }}>Key Capabilities</motion.h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", alignItems: "center" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                  {[
                    "AI-driven mentor support & 24/7 tutoring.",
                    "Integration with enterprise learning systems (LMS).",
                    "Real-time progress tracking & skill heatmaps.",
                    "Direct talent-to-opportunity mapping."
                  ].map((label, i) => (
                    <motion.div key={i} variants={FADE_UP} style={{ display: "flex", gap: "16px", alignItems: "center", fontSize: "var(--font-size-body-large)" }}>
                      <CheckCircle style={{ color: "var(--accent)" }} />
                      <span style={{ color: "var(--text-main)" }}>{label}</span>
                    </motion.div>
                  ))}
                </div>
                <div style={{ padding: "48px", background: "var(--secondary-bg)", borderRadius: "24px", border: "1px solid var(--border)" }}>
                   <p style={{ fontSize: "var(--font-size-heading-medium)", color: "var(--text-muted)", fontStyle: "italic", lineHeight: 1.5 }}>
                     &quot;OptGrad democratizes access to high-tier education, ensuring every learner has a direct, optimized path to their future.&quot;
                   </p>
                </div>
              </div>
            </div>

          </motion.div>
        </section>

        <section className={styles.section} style={{ background: "var(--secondary-bg)", borderTop: "1px solid var(--border)", marginTop: "100px" }}>
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={STAGGER} style={{ textAlign: "center", maxWidth: "800px", margin: "0 auto" }}>
              <motion.h2 variants={FADE_UP} style={{ font: "var(--font-display-medium)", marginBottom: "24px" }}>Start Your Journey.</motion.h2>
              <motion.p variants={FADE_UP} style={{ color: "var(--text-muted)", marginBottom: "40px", fontSize: "var(--font-size-body-large)" }}>
                Build your personalized AI learning roadmap today and accelerate your career.
              </motion.p>
              <motion.div variants={FADE_UP}>
                <Link href="/apply" className={`${styles.button} ${styles.primary}`}>
                  Get Started
                </Link>
              </motion.div>
            </motion.div>
        </section>
      </main>
      <Footer />
    </>
  );
}
