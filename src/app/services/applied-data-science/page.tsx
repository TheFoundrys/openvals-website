"use client";

import { motion } from "framer-motion";
import { 
  BarChart3, 
  LineChart, 
  Database, 
  PieChart, 
  CheckCircle2, 
  TrendingUp,
  Search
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

export default function DataSciencePage() {
  const whatWeDo = [
    { icon: BarChart3, title: "Data Analytics", desc: "Analyze historical data to uncover trends and patterns." },
    { icon: LineChart, title: "Predictive Modeling", desc: "Forecast future outcomes using advanced statistical and ML models." },
    { icon: Database, title: "Data Engineering", desc: "Build scalable pipelines for data collection, cleaning, and transformation." },
    { icon: PieChart, title: "Visualization & BI", desc: "Create dashboards and reports for real-time decision-making." }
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
              Applied <span style={{ fontWeight: 500 }}>Data Science.</span><br />
              <span style={{ color: "var(--accent)", fontWeight: 500 }}>Turn Data into Intelligence.</span>
            </motion.h1>

            <motion.p variants={FADE_UP} style={{ 
              fontSize: "var(--font-size-heading-medium)", 
              color: "var(--text-muted)", 
              lineHeight: 1.6, 
              maxWidth: "700px", 
              margin: "0 auto 32px" 
            }}>
              Unlock insights that drive smarter decisions and business growth.
            </motion.p>

            <motion.div variants={FADE_UP}>
              <Link href="/apply" className={`${styles.button} ${styles.primary}`}>
                Explore Data Insights &rarr;
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* OVERVIEW SECTION */}
        <section className={styles.section} style={{ background: "var(--secondary-bg)", borderTop: "1px solid var(--border)" }}>
          <div style={{ maxWidth: "1000px", margin: "0 auto", textAlign: "center" }}>
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={STAGGER}>
              <motion.h2 variants={FADE_UP} style={{ font: "var(--font-display-medium)", marginBottom: "24px" }}>Overview</motion.h2>
              <motion.p variants={FADE_UP} style={{ fontSize: "var(--font-size-body-large)", color: "var(--text-muted)", lineHeight: 1.8 }}>
                Data is the foundation of AI. We help organizations harness structured and unstructured data 
                to generate meaningful insights and predictions, empowering data-driven transformation.
              </motion.p>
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
                <Search size={24} color="var(--accent)" /> Key Capabilities
              </h3>
              <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "16px" }}>
                {[
                  "Data Cleaning & Processing",
                  "Predictive & Prescriptive Analytics",
                  "Big Data (Spark, Hadoop)",
                  "Data Warehousing",
                  "BI Tools (Power BI, Tableau)"
                ].map((cap, i) => (
                  <li key={i} style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "var(--font-size-body-large)", color: "var(--text-muted)" }}>
                    <CheckCircle2 color="var(--accent)" size={18} /> {cap}
                  </li>
                ))}
              </ul>
            </div>
            <div style={{ padding: "40px", background: "var(--primary-bg)", borderRadius: "24px", border: "1px solid var(--border)" }}>
              <h3 style={{ font: "var(--font-heading-medium)", marginBottom: "24px", display: "flex", alignItems: "center", gap: "10px" }}>
                <TrendingUp size={24} color="var(--accent)" /> Outcomes
              </h3>
              <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "16px" }}>
                {[
                  "Data-driven decision making",
                  "Improved forecasting accuracy",
                  "Better customer insights",
                  "Optimized operations"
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
                "Sales Forecasting",
                "Customer Segmentation",
                "Demand Prediction",
                "Business Intelligence Dashboards"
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
              <h2 style={{ font: "var(--font-display-medium)", marginBottom: "20px", color: "#fff" }}>Ready to master your data?</h2>
              <p style={{ fontSize: "var(--font-size-body-large)", marginBottom: "32px", color: "#fff" }}>
                Convert your raw data into a competitive advantage today.
              </p>
              <Link href="/apply" className={styles.button} style={{ background: "#fff", color: "var(--accent-fill)", fontWeight: 500 }}>
                Get a Data Strategy Session
              </Link>
           </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
