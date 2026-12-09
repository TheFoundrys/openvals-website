"use client";

import { motion, Variants } from "framer-motion";
import { Activity, Compass, Cpu, Gauge, ShieldAlert, ShieldCheck, ArrowRight } from "lucide-react";
import Link from "next/link";
import styles from "./ui.module.css";

const FADE_UP: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50 } as const },
};

const STAGGER: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export function ServicesPart() {
  return (
    <div className={styles.wFull}>
      <div style={{ marginBottom: "12px" }}>
        <motion.h3 variants={FADE_UP} className={styles.sectionTitleHighlighted} style={{ font: "var(--font-heading-xxlarge)", margin: 0 }}>
          Our Services
        </motion.h3>
      </div>

      <motion.div
        className={styles.grid}
        variants={STAGGER}
        style={{ marginTop: 0 }}
      >
        {[
          {
            icon: Gauge,
            title: "AI Risk Assessment",
            desc: "Free trust score baseline, risk map, and remediation priorities.",
            href: "/ai-risk-assessment"
          },
          {
            icon: ShieldAlert,
            title: "AI Security",
            desc: "Adversarial testing for jailbreaks, prompt injection, and leakage.",
            href: "/ai-security"
          },
          {
            icon: Activity,
            title: "AI Model Validation",
            desc: "Industrial-grade evaluation of performance, bias, reliability, and safety.",
            href: "/ai-model-validation"
          },
        ].map((service, i) => (
          <motion.div
            key={i}
            className={styles.card}
            variants={FADE_UP}
            style={{
              display: "flex",
              padding: "24px",
              flexDirection: "column",
              gap: "16px",
              background: "rgba(255, 255, 255, 0.03)",
              backdropFilter: "blur(10px)",
              border: "1px solid var(--border)",
              height: "100%"
            }}
          >
            <div style={{ color: "var(--accent)" }}><service.icon size={32} strokeWidth={1.5} /></div>
            <div>
              <h4 style={{ margin: "0 0 8px 0", font: "var(--font-heading-medium)" }}>{service.title}</h4>
              <p style={{ margin: 0, fontSize: "var(--font-size-body-medium)", color: "var(--text-muted)", lineHeight: "1.5" }}>{service.desc}</p>
            </div>
            <Link href={service.href} className={styles.textLink} style={{ marginTop: "auto", fontSize: "var(--font-size-body-medium)", color: "var(--accent)", display: "inline-flex", alignItems: "center", gap: "6px", fontWeight: 500 }}>
              Explore <ArrowRight size={16} />
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export function PillarsPart() {
  return (
    <div className={styles.wFull}>
      <div style={{ marginBottom: "12px" }}>
        <motion.h3 variants={FADE_UP} className={styles.sectionTitleHighlighted} style={{ font: "var(--font-heading-xxlarge)", margin: 0 }}>
          Our Core Pillars
        </motion.h3>
      </div>

      <motion.div
        className={styles.grid}
        variants={STAGGER}
        style={{ marginTop: 0 }}
      >
        {[
          {
            icon: Compass,
            title: "AI Compass",
            desc: "Strategic foresight and technical clarity for enterprise AI defined.",
            href: "/services/ai-compass",
            color: "#4facfe"
          },
          {
            icon: Cpu,
            title: "AI Engineering & Data Analytics",
            desc: "Architecting production-grade AI systems that scale securely.",
            href: "/services/ai-engineering-data",
            color: "#00f2fe"
          },
          {
            icon: ShieldCheck,
            title: "AI Quality & Assurance",
            desc: "Industrial-grade validation and proactive security auditing.",
            href: "/services/ai-quality-assurance",
            color: "#706fd3"
          },
        ].map((item, i) => (
          <motion.div
            key={i}
            className={styles.card}
            variants={FADE_UP}
            style={{
              display: "flex",
              padding: "24px",
              flexDirection: "column",
              gap: "16px",
              background: "var(--card-bg)",
              border: "1px solid var(--border)",
              position: "relative",
              overflow: "hidden",
              height: "100%"
            }}
          >
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "4px",
              height: "100%",
              background: item.color,
              opacity: 0.6
            }} />
            <div style={{ color: item.color }}><item.icon size={32} strokeWidth={1.5} /></div>
            <div>
              <h4 style={{ margin: "0 0 8px 0", font: "var(--font-heading-medium)" }}>{item.title}</h4>
              <p style={{ margin: 0, fontSize: "var(--font-size-body-medium)", color: "var(--text-muted)", lineHeight: "1.5" }}>{item.desc}</p>
            </div>
            <Link href={item.href} className={styles.textLink} style={{ marginTop: "auto", fontSize: "var(--font-size-body-medium)", color: item.color, display: "inline-flex", alignItems: "center", gap: "6px", fontWeight: 500 }}>
              Learn More <ArrowRight size={16} />
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export default function ServicesPillars() {
  return (
    <div className={styles.wFull}>
      <ServicesPart />
      <div style={{ height: "40px" }} />
      <PillarsPart />
    </div>
  );
}
