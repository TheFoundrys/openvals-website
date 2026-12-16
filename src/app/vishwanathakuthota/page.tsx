"use client";

import { motion } from "framer-motion";
import { ExternalLink, Book, FileText } from "lucide-react";
import styles from "../../components/ui.module.css";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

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

const BOOKS = [
  {
    title: "The Shadows Of Deception",
    subtitle: "Unveiling Cyber Realms",
    link: "https://www.amazon.in/Shadows-Deception-Unveiling-Cyber-Realms-ebook/dp/B0CJ9M698Y"
  },
  {
    title: "The Fabric of Law",
    subtitle: "Understanding Jurisprudence and Legal Principles",
    link: "https://www.amazon.in/Fabric-Law-Understanding-Jurisprudence-Principles-ebook/dp/B0D1JQ76YG"
  }

];

const PUBLICATIONS = [
  {
    title: "MentalLLM: A Transformer-Based Large Language Model Framework for Depression Detection.",
    subtitle: "Document ID: 11525902",
    link: "https://ieeexplore.ieee.org/document/11525902/"
  },
  {
    title: "Microplastics Detection Using Deep Learning Ensemble with Vision Language Models.",
    subtitle: "Document ID: 11525939",
    link: "https://ieeexplore.ieee.org/document/11525939"
  },
  {
    title: "A Multi-Agent Quantum Chain of Thought Reasoning and Accuracy Accelerators Framework.",
    subtitle: "Document ID: 11525967",
    link: "https://ieeexplore.ieee.org/document/11525967"
  },
  {
    title: "Vulnerability Detection and Monitoring Using LLM",
    subtitle: "Document ID: 10456393",
    link: "https://ieeexplore.ieee.org/document/10456393/ "
  },
  {
    title: "A Multi-Agent Garage Service Search and Recommendation with Hybrid MLs and LLMs",
    subtitle: "Document ID: 10940937",
    link: "https://ieeexplore.ieee.org/document/10940937"
  },
  {
    title: "Hybrid Q-Learning with VLMs Reasoning Features.",
    subtitle: "Document ID: 11040757",
    link: "https://ieeexplore.ieee.org/document/11040757"
  },
  {
    title: "Comparative Analysis of Diverse Architectures for Accurate Blood Cancer Cell Classification.",
    subtitle: "Document ID: 10497341",
    link: "https://ieeexplore.ieee.org/document/10497341"
  },
  {
    title: "RAG-Enhanced Multi-Model Ensemble for Automated Vulnerability Detection Using SLMs.",
    subtitle: "Document ID: 11429262",
    link: "https://ieeexplore.ieee.org/document/11429262"
  },
  {
    title: "Multi-Agent Phishing Detection And Deletion via Small VLM and LLM Reasoning.",
    subtitle: "Document ID: 11429303",
    link: "https://ieeexplore.ieee.org/document/11429303"
  },
  {
    title: "Quantum-Enhanced Tax Revenue via A-Challan: ML, LLMs, and QML Approaches.",
    subtitle: "Document ID: 11526131",
    link: "https://ieeexplore.ieee.org/document/11526131"
  },
  {
    title: "Pose Detection: Integrating Machine Learning with Large Vision Models.",
    subtitle: "Document ID: 11211028",
    link: "https://ieeexplore.ieee.org/document/11211028"
  },
  {
    title: "Financial Voucher Analysis with LVMs and Financial LLMs.",
    subtitle: "Document ID: 11118347",
    link: "https://ieeexplore.ieee.org/document/11118347"
  },
  {
    title: "Hybrid ML-SLM RAG System for Large Technical PDFs .",
    subtitle: "Document ID: 11118759",
    link: "https://ieeexplore.ieee.org/document/11118759"
  },
  {
    title: "Multi-Vision LVMs Model Ensemble for Gold Jewelry Authenticity Verification.",
    subtitle: "Document ID: 11118918",
    link: "https://ieeexplore.ieee.org/document/11118918"
  }
];

type RecognitionItem = {
  logo?: string;
  logoText?: string;
  logoSubtext?: string;
  title: string;
  desc: string;
  link: string;
};

const RECOGNITION: RecognitionItem[] = [
  {
    logo: "/logos/tradeflock.webp",
    title: "TradeFlock",
    desc: "Best Startup CEOs - 2024",
    link: "https://tradeflock.com/best-startup-ceos-2024-vishwanath-akuthota/"
  },
  {
    logo: "/logos/cconnects.webp",
    title: "The CConnects",
    desc: "Redefining AI with AI-360 Framework",
    link: "https://thecconnects.com/redefining-ai-with-ai-360-vishwanath-and-the-legacy-of-dr-pinnacle/"
  },
  {
    logo: "/logos/ehealth-300-98.png",
    title: "Elets Healthcare",
    desc: "Healthcare Innovation Excellence Award",
    link: "https://ehealth.eletsonline.com/2024/06/13th-elets-healthcare-innovation-awards-ceremony-honoured-exemplary-contributions-towards-advancing-healthcare-innovation/"
  },
  {
    logo: "/logos/pride-india-awards.png",
    title: "Pride India Awards",
    desc: "Excellence in AI & Deep Tech Innovation",
    link: "https://www.instagram.com/p/DKiuoYBMeWA/"
  },
  {
    logoText: "Forbes",
    title: "Forbes",
    desc: "Featured recognition",
    link: "https://www.instagram.com/reel/DPwXAtvAa64"
  },
  {
    logo: "/logos/blindwink.png",
    logoSubtext: "Research  |  Branding  |  Media  |  PR",
    title: "Blindwink",
    desc: "Research, Branding, Media & PR recognition",
    link: "/vishwanathakuthota/blindwink"
  }
];

export default function VishwanathAkuthota() {
  return (
    <>
      <Header />

      <main style={{ position: "relative" }}>
        <section className={styles.section} style={{ backgroundColor: "var(--secondary-bg)", padding: "120px var(--container-padding) 100px" }}>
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
                    <h1 style={{ font: "var(--font-display-large)", marginBottom: "8px" }}>Vishwanath Akuthota</h1>
                    <p style={{ fontSize: "var(--font-size-heading-medium)", color: "var(--accent)", fontWeight: 500 }}>Founder</p>
                  </div>

                  <p style={{ fontSize: "var(--font-size-body-large)", color: "var(--text-muted)", lineHeight: 1.6, textAlign: "left", maxWidth: "800px" }}>
                    Vishwanath Akuthota is a distinguished deep-tech entrepreneur and AI architect with over 1.5 decades of experience in Artificial Intelligence, Machine Learning, and Generative AI. He has been at the forefront of building world-class AI products and Large Language Model (LLM) applications.
                  </p>

                  <p style={{ fontSize: "var(--font-size-body-large)", color: "var(--text-muted)", lineHeight: 1.6, textAlign: "left", maxWidth: "800px" }}>
                    His work is characterized by a mission to develop responsible and trustworthy AI systems that align with ethical principles and industry standards.
                  </p>

                  <blockquote style={{ fontSize: "var(--font-size-heading-medium)", fontStyle: "italic", borderLeft: "4px solid var(--accent)", paddingLeft: "24px", margin: "16px 0", color: "var(--text-main)", textAlign: "left" }}>
                    &quot;Creating valuable products requires an engineering mindset combined with the precision of a mathematician. Our mission is to build responsible, ethical, and trustworthy AI that empowers humanity.&quot;
                  </blockquote>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "16px", alignItems: "flex-start" }}>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "flex-start" }}>
                      <a href="https://www.linkedin.com/in/vishwanathakuthota/" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 500, color: "var(--text-main)", padding: "8px 12px", background: "var(--primary-bg)", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "var(--font-size-body-medium)", transition: "all 0.2s", whiteSpace: "nowrap" }}>
                        <img src="/logos/linkedin.svg" alt="" aria-hidden="true" style={{ height: "16px", width: "16px" }} /> LinkedIn <ExternalLink size={14} />
                      </a>
                      <a href="https://x.com/Vishakuthota" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 500, color: "var(--text-main)", padding: "8px 12px", background: "var(--primary-bg)", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "var(--font-size-body-medium)", transition: "all 0.2s", whiteSpace: "nowrap" }}>
                        X (Twitter) <ExternalLink size={14} />
                      </a>
                      <a href="https://github.com/vishwanathakuthota" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 500, color: "var(--text-main)", padding: "8px 12px", background: "var(--primary-bg)", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "var(--font-size-body-medium)", transition: "all 0.2s", whiteSpace: "nowrap" }}>
                        <img src="/logos/github.svg" alt="" aria-hidden="true" style={{ height: "16px", width: "16px", filter: "invert(var(--icon-invert))" }} /> GitHub <ExternalLink size={14} />
                      </a>
                      <a href="https://www.researchgate.net/profile/Vishwanath-Akuthota" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 500, color: "var(--text-main)", padding: "8px 12px", background: "var(--primary-bg)", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "var(--font-size-body-medium)", transition: "all 0.2s", whiteSpace: "nowrap" }}>
                        <img src="/logos/researchgate.png" alt="RG" style={{ height: "16px", width: "auto", filter: "invert(var(--icon-invert))" }} /> ResearchGate <ExternalLink size={14} />
                      </a>
                      <a href="https://scholar.google.com/citations?user=RBRXfMkAAAAJ&hl=en" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 500, color: "var(--text-main)", padding: "8px 12px", background: "var(--primary-bg)", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "var(--font-size-body-medium)", transition: "all 0.2s", whiteSpace: "nowrap" }}>
                        <img src="/logos/google-scholar.svg" alt="" aria-hidden="true" style={{ height: "16px", width: "16px" }} /> Google Scholar <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                </motion.div>
              </div>


              {/* AUTHORED BOOKS */}
              <div>
                <motion.h2 variants={FADE_UP} style={{ font: "var(--font-display-medium)", marginBottom: "40px", paddingBottom: "16px", borderBottom: "1px solid var(--border)" }}>Authored Books</motion.h2>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "24px" }}>
                  {BOOKS.map((book, idx) => (
                    <motion.a key={idx} variants={FADE_UP} href={book.link} target="_blank" rel="noopener noreferrer" className={styles.card} style={{ display: "flex", alignItems: "flex-start", gap: "20px", padding: "32px", textAlign: "left" }}>
                      <div
                        style={{
                          width: "56px",
                          height: "56px",
                          minWidth: "56px",
                          minHeight: "56px",
                          maxWidth: "56px",
                          maxHeight: "56px",
                          flex: "0 0 56px",
                          flexShrink: 0,
                          alignSelf: "flex-start",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(96, 165, 250, 0.1)",
                          borderRadius: "14px",
                          color: "var(--accent)",
                        }}
                      >
                        <Book size={28} style={{ margin: 0, flexShrink: 0 }} />
                      </div>
                      <div style={{ flex: "1 1 auto", minWidth: 0 }}>
                        <h3 style={{ font: "var(--font-heading-medium)", marginBottom: "8px" }}>{book.title}</h3>
                        <p style={{ fontSize: "var(--font-size-body-large)", color: "var(--text-muted)", lineHeight: 1.5, marginBottom: "16px" }}>{book.subtitle}</p>
                        <span style={{ fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--accent)", display: "flex", alignItems: "center", gap: "6px" }}>View on Amazon <ExternalLink size={14} style={{ margin: 0, flexShrink: 0 }} /></span>
                      </div>
                    </motion.a>
                  ))}
                </div>
              </div>

              {/* PUBLISHED RESEARCH */}
              <div>
                <motion.h2 variants={FADE_UP} style={{ font: "var(--font-display-medium)", marginBottom: "40px", paddingBottom: "16px", borderBottom: "1px solid var(--border)" }}>IEEE Publication & Research</motion.h2>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "24px" }}>
                  {PUBLICATIONS.map((publication, idx) => (
                    <motion.a key={idx} variants={FADE_UP} href={publication.link} target="_blank" rel="noopener noreferrer" className={styles.card} style={{ display: "flex", alignItems: "flex-start", gap: "20px", padding: "32px", textAlign: "left" }}>
                      <div
                        style={{
                          width: "56px",
                          height: "56px",
                          minWidth: "56px",
                          minHeight: "56px",
                          maxWidth: "56px",
                          maxHeight: "56px",
                          flex: "0 0 56px",
                          flexShrink: 0,
                          alignSelf: "flex-start",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(96, 165, 250, 0.1)",
                          borderRadius: "14px",
                          color: "var(--accent)",
                        }}
                      >
                        <FileText size={28} style={{ margin: 0, flexShrink: 0 }} />
                      </div>
                      <div style={{ flex: "1 1 auto", minWidth: 0 }}>
                        <h3 style={{ font: "var(--font-heading-medium)", marginBottom: "8px" }}>{publication.title}</h3>
                        <p style={{ fontSize: "var(--font-size-body-large)", color: "var(--text-muted)", lineHeight: 1.5, marginBottom: "16px" }}>{publication.subtitle}</p>
                        <span style={{ fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--accent)", display: "flex", alignItems: "center", gap: "6px" }}>View on IEEE Xplore <ExternalLink size={14} style={{ margin: 0, flexShrink: 0 }} /></span>
                      </div>
                    </motion.a>
                  ))}
                </div>
              </div>

              {/* RECOGNITION & MEDIA - HI-VIS REDESIGN */}
              <div style={{ marginTop: "80px" }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: "20px", marginBottom: "48px", borderBottom: "1px solid var(--border)", paddingBottom: "24px" }}>
                  <motion.h2 variants={FADE_UP} style={{ font: "var(--font-display-medium)", margin: 0 }}>Media & Recognition</motion.h2>
                  <motion.span variants={FADE_UP} style={{ color: "var(--accent)", fontSize: "var(--font-size-body-medium)", fontWeight: "500", letterSpacing: "0.1em", textTransform: "uppercase" }}>As seen in</motion.span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: "24px" }}>
                  {RECOGNITION.map((item, idx) => (
                    <motion.a
                      key={idx}
                      variants={FADE_UP}
                      href={item.link}
                      target={item.link.startsWith("http") ? "_blank" : undefined}
                      rel={item.link.startsWith("http") ? "noopener noreferrer" : undefined}
                      className={styles.card}
                      style={{
                        padding: "0",
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        background: "var(--secondary-bg)",
                        transition: "transform 0.3s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.3s ease",
                        minWidth: 0
                      }}
                    >
                      <div style={{
                        height: "140px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "100%",
                        background: item.logoText || item.title === "Blindwink" ? "#252525" : "white",
                        padding: "24px",
                        position: "relative"
                      }}>
                        {item.logoText ? (
                          <div style={{ color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", lineHeight: 1 }}>
                            <div style={{ fontFamily: item.title === "Forbes" ? "Georgia, serif" : "Arial, sans-serif", fontSize: "var(--font-size-heading-xxlarge)", fontWeight: item.title === "Forbes" ? 800 : 800, letterSpacing: item.title === "Forbes" ? 0 : "-0.04em" }}>
                              {item.logoText}
                            </div>
                            {item.logoSubtext && (
                              <div style={{ fontSize: "var(--font-size-body-small)", fontWeight: 500, letterSpacing: "0.02em" }}>
                                {item.logoSubtext}
                              </div>
                            )}
                          </div>
                        ) : (
                          <img
                            src={item.logo || ""}
                            alt={item.title}
                            style={{
                              maxHeight: item.title === "Blindwink" ? "112px" : "70px",
                              maxWidth: item.title === "Blindwink" ? "92%" : "80%",
                              width: item.title === "Blindwink" ? "92%" : "auto",
                              objectFit: "contain"
                            }}
                          />
                        )}
                        <div style={{ position: "absolute", top: "12px", right: "12px", background: "var(--accent-fill)", color: "white", fontSize: "var(--font-size-body-small)", fontWeight: "500", padding: "4px 8px", borderRadius: "4px", textTransform: "uppercase" }}>Feature</div>
                      </div>

                      <div style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "10px", flexGrow: 1 }}>
                        <h3 style={{ font: "var(--font-heading-medium)", color: "var(--text-main)", margin: 0 }}>{item.title}</h3>
                        <p style={{ fontSize: "var(--font-size-body-large)", color: "var(--text-muted)", lineHeight: "1.5", margin: 0 }}>{item.desc}</p>

                        <div style={{ marginTop: "auto", paddingTop: "20px", borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "8px", fontSize: "var(--font-size-body-medium)", fontWeight: "500", color: "var(--accent)" }}>
                          View Official Press Release <ExternalLink size={14} style={{ margin: 0 }} />
                        </div>
                      </div>
                    </motion.a>
                  ))}
                </div>
              </div>

            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
