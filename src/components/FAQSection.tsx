"use client";

import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";

type FAQEntry = {
  question: string;
  answer: ReactNode;
};

const FAQ_DATA: FAQEntry[] = [
  {
    question: "What exactly is OpenVals?",
    answer:
      'Think of us as the "safety inspectors" for the AI world. Just like you wouldn\'t drive a car that hasn\'t been crash-tested, we believe you shouldn\'t deploy AI that hasn\'t been thoroughly checked for safety, reliability, and security. We provide the "Trust Layer" that makes sure your AI is doing what it\'s supposed to do.',
  },
  {
    question: "Can't I just trust my AI model if it's working fine in testing?",
    answer:
      'Here\'s the thing: AI fails differently than normal software. It doesn\'t just "crash"—it might start giving wrong answers with total confidence (hallucinations), or it might have hidden biases you haven\'t noticed yet. Validation is about finding those "quiet failures" before they reach your customers.',
  },
  {
    question: 'You mention an "AI Assurance Framework." What does that actually mean for me?',
    answer: (
      <>
        <p style={{ margin: 0 }}>
          It&apos;s just our way of making sure we don&apos;t miss anything. We look at four main things:
        </p>
        <ul
          style={{
            margin: "16px 0 0",
            paddingLeft: "20px",
            color: "var(--text-muted)",
            lineHeight: 1.6,
            fontSize: "var(--font-size-body-large)",
          }}
        >
          <li>Is it accurate? (Validation)</li>
          <li>Can it be hacked? (Vulnerability)</li>
          <li>Does it stay consistent over time? (Variability)</li>
          <li>Can you prove it&apos;s safe to auditors? (Verifiability)</li>
        </ul>
      </>
    ),
  },
  {
    question: 'What\'s this "Adversarial First" approach I keep hearing about?',
    answer:
      'Most people test their AI to see if it works. We test it to see how it breaks. We act like the "bad guys" to find the weak spots in your model before anyone else does. It\'s better to find a bug in our lab than in your production environment.',
  },
  {
    question: 'What is "AI Security"? Is it as intense as it sounds?',
    answer:
      "It's essentially a high-stakes stress test. We try to trick your AI using techniques like prompt injection, jailbreaking, and data leakage probes. If your AI can withstand adversarial security testing, it's much more likely to be safe in the wild.",
  },
  {
    question: "Is my data safe while you're testing it?",
    answer:
      'Absolutely. Security is literally in our name. One of the main things we check for is "data leakage"—making sure your AI doesn\'t accidentally reveal sensitive training data or private information when someone asks it the right (or wrong) question.',
  },
  {
    question: "What do I actually get at the end of the day?",
    answer:
      'You get a clear, easy-to-read report that tells you exactly how ready your AI is for the real world. We give you a "readiness score" and a list of specific things you can do to make your model safer and more reliable.',
  },
  {
    question: "Is OpenVals only for big tech companies?",
    answer:
      "Not at all. If you're building or using AI for anything important—whether you're a startup or a global enterprise—you need to know it's trustworthy. If it's business-critical, it's OpenVals-critical.",
  },
  {
    question: "How do we get started?",
    answer:
      "Just reach out! We can show you a sample report so you can see exactly what our validation looks like, or we can jump straight into checking your first model. No more guessing—just clear, validated trust.",
  },
  {
    question: "What is AI Compass?",
    answer:
      "AI Compass is our premier validation framework designed to stress-test AI models against real-world failures. It provides a comprehensive audit of safety, reliability, and performance metrics before you go to production.",
  },
  {
    question: "How does AI Compass work?",
    answer:
      "We use a multi-layered approach involving automated adversarial security testing, behavioral analysis, and edge-case simulation. Our proprietary algorithms detect subtle drifts and vulnerabilities that standard testing often misses.",
  },
  {
    question: "Who should use AI Compass?",
    answer:
      "Any organization deploying AI into business-critical environments. This includes fintech, healthcare providers, legal tech, and enterprise SaaS companies who need to ensure their AI is both safe and compliant.",
  },
  {
    question: "Is AI Compass suitable for startups?",
    answer:
      "Absolutely. We offer scalable validation tiers that allow startups to build trust with early customers and investors by demonstrating a 'security-first' approach to their AI development.",
  },
  {
    question: "How long does implementation take?",
    answer:
      "Initial vulnerability scans can be completed in as little as 48 hours. A full comprehensive audit and continuous monitoring setup typically takes 1-2 weeks depending on the complexity of your models.",
  },
];

function FAQItem({
  question,
  answer,
  isOpen,
  onClick,
  headingTag,
}: {
  headingTag: "h2" | "h3";
  question: string;
  answer: ReactNode;
  isOpen: boolean;
  onClick: () => void;
}) {
  const QuestionHeading = headingTag;
  return (
    <div
      style={{
        borderBottom: "1px solid var(--border)",
        padding: "24px 0",
        cursor: "pointer"
      }}
      onClick={onClick}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "nowrap", width: "100%" }}>
        <QuestionHeading style={{ margin: 0, font: "var(--font-heading-medium)", color: "var(--text-main)", flex: 1, paddingRight: "8px" }}>
          {question}
        </QuestionHeading>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)", flexShrink: 0, minWidth: "24px" }}
        >
          {isOpen ? <Minus size={20} /> : <Plus size={20} />}
        </motion.div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="faq-content"
            initial={{ height: 0, opacity: 0, marginTop: 0 }}
            animate={{ height: "auto", opacity: 1, marginTop: 16 }}
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <motion.div
              style={{ color: "var(--text-muted)", lineHeight: "1.6", fontSize: "var(--font-size-body-large)" }}
            >
              {typeof answer === "string" ? <p style={{ margin: 0 }}>{answer}</p> : answer}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * `asPageTitle`: the FAQ title is the page's h1 (the /faqs page). Elsewhere it
 * is a section h2, so the page keeps one h1; questions sit one level below.
 */
export default function FAQSection({ wide = false, asPageTitle = false }: { wide?: boolean; asPageTitle?: boolean }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const Title = asPageTitle ? motion.h1 : motion.h2;
  const subHeading = asPageTitle ? "h2" : "h3";
  const StillHeading = subHeading;

  return (
    <section style={{
      padding: "var(--section-padding) var(--container-padding)",
      backgroundColor: "var(--primary-bg)",
      position: "relative"
    }}>
      <motion.div
        className="container"
        style={wide ? { width: "auto" } : { maxWidth: "800px" }}
      >
        <div style={{ textAlign: "center", marginBottom: "60px" }}>
          <Title
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ font: asPageTitle ? "var(--font-display-large)" : "var(--font-display-medium)", marginBottom: "16px" }}
          >
            Frequently Asked Questions
          </Title>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            style={{ color: "var(--text-muted)", font: "var(--font-body-large)" }}
          >
            Everything you need to know about our validation process.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          {FAQ_DATA.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              headingTag={subHeading}
              isOpen={openIndex === index}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          style={{
            marginTop: "60px",
            textAlign: "center",
            padding: "40px",
            borderRadius: "24px",
            backgroundColor: "var(--secondary-bg)",
            border: "1px solid var(--border)"
          }}
        >
          <StillHeading style={{ marginBottom: "12px", font: "var(--font-heading-medium)" }}>Still have questions?</StillHeading>
          <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>
            Our team is ready to help you navigate the complexities of AI validation.
          </p>
          <a
            href="https://calendly.com/vishwanath-akuthota/30min"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-block",
              padding: "12px 32px",
              backgroundColor: "var(--accent-fill)",
              color: "#fff",
              borderRadius: "12px",
              fontWeight: 500,
              transition: "transform 0.2s"
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = "scale(1.05)"}
            onMouseOut={(e) => e.currentTarget.style.transform = "scale(1)"}
          >
            Contact Support
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
