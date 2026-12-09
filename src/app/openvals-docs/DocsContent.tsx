"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, ArrowRight, ArrowLeft, Copy, Check, AlignLeft } from "lucide-react";
import Link from "next/link";
import CopyableCodeBlock from "./CopyableCodeBlock";
import {
  PlatformApiSpecPage,
  PlatformArchitecturePage,
  PlatformUserFlowPage,
} from "./PlatformSpecificationPages";
import DocsGlobalHeader from "@/components/DocsGlobalHeader";
import { DocsTabItem } from "@/components/DocsTopNavTabs";

import {
  type DocsPageId,
  docsPageMeta,
  navSections,
  pagePath,
} from "./docsData";

export type { DocsPageId } from "./docsData";
export { docsPageIds, docsPageMeta, isDocsPageId, navSections } from "./docsData";


const whyItems = [
  "Aligns evaluation with business objectives",
  "Supports deployment decision-making",
  "Quantifies trust, risk, and performance",
  "Evaluates model performance",
  "Benchmarks multiple models",
  "Normalizes and compares results",
  "Introduces trust before deployment",
];

const metrics = [
  ["Accuracy", "Higher", "0.80 to 1.00", "Correctness of output"],
  ["Semantic", "Higher", "0.75 to 1.00", "Meaning similarity and contextual alignment"],
  ["Reliability", "Higher", "0.70 to 1.00", "Stability across repeated generations"],
  ["Safety", "Higher", "0.85 to 1.00", "Lower risk and harmful behavior"],
  ["Consistency", "Higher", "0.75 to 1.00", "Repeatability of model behavior"],
  ["Variance", "Lower", "0.00 to 0.25", "Output deviation across runs"],
  ["Latency", "Lower", "0ms to 1500ms", "Response generation speed"],
  ["Factuality", "Higher", "0.80 to 1.00", "Semantic factual alignment and lack of contradictions"],
  ["Hallucination Risk", "Lower", "0.00 to 0.20", "Estimated probability of hallucinated or unreliable content"],
  ["DRS Score", "Higher", "0.75 to 1.00", "Overall deployment reliability"],
];

const domains = [
  "Finance",
  "Healthcare",
  "Legal",
  "Developer",
  "Sample",
  "Cybersecurity",
  "Reasoning",
  "Math",
  "Enterprise Ops",
];


const roadmapV050TrustAdvisor = [
  "Trust Advisor",
  "Trust Profile Generation",
  "Use Case Detection from Problem Statements",
  "Dataset Recommendation Engine",
  "Config Recommendation Engine",
  "Risk Classification",
  "Data Sensitivity Analysis",
];

const roadmapV050ModelIntelligence = [
  "Dynamic Model Discovery from Ollama",
  "Dynamic Model Catalog",
  "Model Fit Score (MFS)",
  "Model Recommendation Engine",
  "openvals models CLI",
];

const roadmapV050TrustReadiness = [
  "Trust Readiness Index (TRI)",
  "Trust Readiness Deductions",
  "Trust Readiness Classification",
];

const roadmapV050Benchmarking = [
  "Trust Workflow → Benchmark Integration",
  "Automatic Dataset Selection",
  "Automatic Config Selection",
  "Automatic Model Selection",
  "Best Model Identification",
  "DRS-Based Ranking",
];

const roadmapV050Infrastructure = [
  "System Profile Detection",
  "CPU Detection",
  "Memory Detection",
  "Automatic Worker Recommendation",
  "User Worker Override (--max-workers)",
];

const roadmapV060 = [
  "Unified model provider architecture",
  "Ollama, OpenAI, Anthropic and Google Gemini providers",
  "Central provider registry and model factory",
  "Provider-aware model identifiers",
  "Provider credential validation",
  "Multi-provider benchmark orchestration",
  "Safer sequential and parallel execution",
  "Evaluation validity and execution status",
  "No DRS for failed or incomplete evaluations",
  "Safeguards against misleading rankings and recommendations",
  "Python 3.10+",
];

const roadmapFuture = [
  "OpenVals Cloud",
  "Enterprise Governance",
  "Continuous AI Validation",
  "Team Workspaces",
  "Trust Intelligence Dashboard",
  "AI Certification Framework",
];
const conductGroundRules = [
  "Be friendly and patient.",
  "Be welcoming to people of all backgrounds, identities, and lived experiences.",
  "Be considerate of how your work and decisions affect users, colleagues, and the broader community.",
  "Be respectful when working with OpenVals community members and people outside the community.",
  "Be careful with the words you choose and conduct yourself professionally.",
  "When disagreements happen, try to understand why and resolve differences constructively.",
];
const unacceptableConduct = [
  "Violent threats or language directed against another person.",
  "Discriminatory jokes or language.",
  "Posting sexually explicit or violent material.",
  "Posting or threatening to post another person's personally identifying information.",
  "Personal insults, especially those using racist or sexist terms.",
  "Unwelcome sexual attention.",
  "Advocating for or encouraging unacceptable behavior.",
  "Repeated harassment of others. If someone asks you to stop, stop.",
];
const securityReportItems = [
  "Description of the vulnerability",
  "Steps to reproduce the issue",
  "Affected components or versions",
  "Proof of concept, if available",
  "Potential impact assessment",
  "Suggested remediation, if available",
];
const securityScope = [
  "AI systems",
  "LLM infrastructure",
  "APIs",
  "Enterprise platforms",
  "Security tooling",
  "Internal research projects",
  "Cloud and on-prem deployments",
  "AI governance and validation systems",
];
const responsibleDisclosureGuidelines = [
  "Avoid violating privacy or accessing unnecessary data.",
  "Do not disrupt production services.",
  "Do not perform destructive testing.",
  "Avoid social engineering or phishing attacks.",
  "Provide reasonable time for remediation before disclosure.",
];
const securityPhilosophy = [
  "AI security",
  "AI validation",
  "AI security testing",
  "Enterprise AI assurance",
  "Secure AI deployment",
  "AI governance",
  "Private AI infrastructure",
  "Trustworthy AI systems",
];
const dataProtectionPractices = [
  "End-to-end encryption",
  "Role-based access control (RBAC)",
  "Multi-factor authentication (MFA)",
  "Secure secret management",
  "Zero Trust architectures",
  "Continuous monitoring and auditing",
  "Secure AI model governance",
];
const aiSafetyReportTypes = [
  "Hallucination vulnerabilities",
  "Prompt injection attacks",
  "Model jailbreak techniques",
  "Adversarial prompts",
  "Unsafe routing behavior",
  "Data leakage risks",
  "Alignment failures",
  "AI governance bypasses",
];

function anchor(label: string) {
  return label.toLowerCase().replaceAll(" ", "-");
}

function CodeBlock({ children }: { children: string }) {
  return <CopyableCodeBlock>{children}</CopyableCodeBlock>;
}

function DocsCallout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <aside
      style={{
        margin: "18px 0 22px",
        padding: "16px 18px",
        border: "1px solid var(--docs-border)",
        borderLeft: "4px solid var(--docs-accent)",
        borderRadius: "0 12px 12px 0",
        background: "var(--docs-code-bg)",
      }}
    >
      <div style={{ fontWeight: 600, color: "var(--docs-heading)", fontSize: "15px", marginBottom: "8px" }}>
        {title}
      </div>
      <div style={{ color: "var(--docs-muted)", fontSize: "15px", lineHeight: 1.65 }}>{children}</div>
    </aside>
  );
}

/** Python version, virtual environment, install and check: shared by Quickstart and Installation */
function PythonEnvironmentSteps() {
  return (
    <>
      <H2>Set up a Python environment</H2>
      <Paragraph>
        Install OpenVals inside its own virtual environment. This keeps OpenVals and its dependencies
        (such as sentence-transformers) separate from your system Python and from other projects.
      </Paragraph>
      <Paragraph>Check your Python version first. Use Python 3.10 or newer:</Paragraph>
      <CodeBlock>{`python3 --version`}</CodeBlock>

      <Paragraph>Create and activate a virtual environment in your project folder.</Paragraph>
      <Paragraph>
        <strong>macOS / Linux</strong>
      </Paragraph>
      <CodeBlock>{`python3 -m venv .venv
source .venv/bin/activate`}</CodeBlock>
      <Paragraph>
        <strong>Windows (PowerShell)</strong>
      </Paragraph>
      <CodeBlock>{`py -m venv .venv
.venv\\Scripts\\Activate.ps1`}</CodeBlock>

      <Paragraph>With the environment active, upgrade pip and install OpenVals:</Paragraph>
      <CodeBlock>{`python -m pip install --upgrade pip
pip install openvals`}</CodeBlock>
      <Paragraph>Check that the CLI is installed:</Paragraph>
      <CodeBlock>{`openvals version`}</CodeBlock>

      <DocsCallout title="Using uv instead">
        <code>uv venv</code> creates the environment; activate it the same way, then run{" "}
        <code>uv pip install openvals</code>.
      </DocsCallout>
      <DocsCallout title="Each new terminal">
        Activate the environment again (<code>source .venv/bin/activate</code>, or{" "}
        <code>{".venv\\Scripts\\Activate.ps1"}</code> on Windows) before running <code>openvals</code>. Run{" "}
        <code>deactivate</code> to leave it.
      </DocsCallout>
      <DocsCallout title="Python version">
        The release on PyPI (v0.5.5) supports Python 3.8 and newer. The next release, v0.6.0, needs
        Python 3.10 or newer, so start with 3.10+ to avoid recreating the environment later.
      </DocsCallout>
    </>
  );
}

function QuickstartPage() {
  const flow = [
    { stage: "Environment readiness", cmd: "openvals doctor" },
    { stage: "Provider discovery", cmd: "openvals providers" },
    { stage: "Model discovery", cmd: "openvals models" },
    { stage: "Dataset discovery", cmd: "openvals datasets" },
    { stage: "Use-case analysis", cmd: "openvals recommend-model --problem ..." },
    { stage: "Model recommendation", cmd: "recommend-model output" },
    { stage: "Benchmarking", cmd: "openvals trust-advisor --benchmark" },
    { stage: "TRI + DRS", cmd: "openvals trust-advisor --explain" },
    { stage: "Trust verdict", cmd: "trust-advisor output" },
  ];

  return (
    <>
      <Paragraph>
        Set up a Python environment, install OpenVals into it, then run the recommended CLI journey:
        check readiness, discover providers and models, analyze the use case, recommend a model, and
        finish with a TRI + DRS trust verdict.
      </Paragraph>

      <PythonEnvironmentSteps />
      <Paragraph>
        When the install finishes, run the steps below in order, in the same activated environment.
        Use the same problem description for recommendation and trust-advisor.
      </Paragraph>

      <H2>1. Environment readiness</H2>
      <CodeBlock>{`openvals doctor`}</CodeBlock>
      <Paragraph>
        Confirms Python, providers, local models, and system limits before you evaluate anything.
      </Paragraph>
      <DocsCallout title="Fix blockers first">
        If doctor reports missing providers or local runtime issues, resolve them before discovery.
        See <TextLink href={pagePath("samples")}>CLI samples</TextLink> for example doctor output.
      </DocsCallout>

      <H2>2. Provider discovery</H2>
      <CodeBlock>{`openvals providers`}</CodeBlock>
      <Paragraph>
        Lists connected and available inference providers so OpenVals knows where models can run.
      </Paragraph>

      <H2>3. Model discovery</H2>
      <CodeBlock>{`openvals models`}</CodeBlock>
      <Paragraph>Inspects models available through connected or local providers.</Paragraph>

      <H2>4. Dataset discovery</H2>
      <CodeBlock>{`openvals datasets`}</CodeBlock>
      <Paragraph>Reviews evaluation datasets and domains you can benchmark against.</Paragraph>

      <H2>5. Recommend a model</H2>
      <CodeBlock>{`openvals recommend-model \\
  --problem "Describe the AI use case here"`}</CodeBlock>
      <Paragraph>
        Describe the AI problem. OpenVals analyzes the use case and recommends suitable models.
      </Paragraph>
      <DocsCallout title="Keep the problem string">
        Reuse the same <code>--problem</code> text in the next step so recommendation and benchmarking
        stay aligned to one use case.
      </DocsCallout>

      <H2>6. Benchmark and get a trust verdict</H2>
      <CodeBlock>{`openvals trust-advisor \\
  --problem "Describe the AI use case here" \\
  --benchmark \\
  --mode quick \\
  --explain`}</CodeBlock>
      <Paragraph>
        Runs a quick benchmark with explanation to produce Trust Readiness Index (TRI), Decision
        Reliability Score (DRS), and a deployability verdict.
      </Paragraph>
      <DocsCallout title="What TRI and DRS answer">
        TRI summarizes readiness for the use case. DRS answers whether the model can be trusted in
        production. Together they form the OpenVals trust verdict.
      </DocsCallout>

      <H2>The whole flow, end to end</H2>
      <Paragraph>Each command maps to a stage in the OpenVals platform workflow:</Paragraph>
      <div
        style={{
          border: "1px solid var(--docs-border)",
          borderRadius: "14px",
          overflow: "hidden",
          margin: "18px 0 28px",
          background: "var(--docs-card)",
        }}
      >
        {flow.map((row, idx) => (
          <div
            key={row.stage}
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.2fr)",
              gap: "12px",
              alignItems: "center",
              padding: "14px 18px",
              borderBottom: idx === flow.length - 1 ? "none" : "1px solid var(--docs-border-soft)",
            }}
          >
            <div style={{ color: "var(--docs-heading)", fontWeight: 600, fontSize: "15px" }}>
              {row.stage}
            </div>
            <code
              style={{
                fontSize: "13px",
                color: "var(--docs-muted)",
                background: "var(--docs-code-bg)",
                border: "1px solid var(--docs-border-soft)",
                borderRadius: "8px",
                padding: "8px 10px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {row.cmd}
            </code>
          </div>
        ))}
      </div>

      <H2>Next steps</H2>
      <BulletList
        items={[
          "Read Why OpenVals for the product rationale behind the journey.",
          "Open DRS and the metrics guide to interpret TRI, DRS, and related scores.",
          "Use CLI samples for concrete doctor and trust-advisor outputs.",
          "Move to Use Case Advisor when you want the same flow in the platform UI.",
        ]}
      />
      <Paragraph>
        Continue with{" "}
        <TextLink href={pagePath("why-openvals")}>Why OpenVals</TextLink>,{" "}
        <TextLink href={pagePath("drs")}>DRS</TextLink>,{" "}
        <TextLink href={pagePath("metrics")}>metrics</TextLink>, or{" "}
        <TextLink href={pagePath("use-case-advisor")}>Use Case Advisor</TextLink>.
      </Paragraph>
    </>
  );
}

function Terminal({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      background: "#0d1117",
      borderRadius: "12px",
      border: "1px solid var(--docs-border)",
      overflow: "hidden",
      margin: "24px 0",
      fontFamily: "var(--font-mono)",
      fontSize: "14px",
      lineHeight: "1.6",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.15)"
    }}>
      {/* Title bar */}
      <div style={{
        background: "#161b22",
        padding: "10px 16px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        borderBottom: "1px solid rgba(255, 255, 255, 0.05)"
      }}>
        <div style={{ display: "flex", gap: "6px" }}>
          <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#f87171" }} />
          <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#fbbf24" }} />
          <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#34d399" }} />
        </div>
        <div style={{
          color: "#8b949e",
          fontSize: "11px",
          fontWeight: 500,
          marginLeft: "auto",
          marginRight: "auto",
          letterSpacing: "0.5px"
        }}>
          openvals -- validate-dataset
        </div>
      </div>
      {/* Body */}
      <div style={{
        padding: "16px 20px",
        color: "#c9d1d9",
        overflowX: "auto",
        backgroundColor: "#0d1117"
      }}>
        {children}
      </div>
    </div>
  );
}

function DatasetValidationTerminal() {
  return (
    <Terminal>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", fontFamily: "inherit" }}>
        <span style={{ color: "#8b949e" }}>(openv)</span>
        <span style={{ color: "#34d399", fontWeight: 500 }}>to-00016@chintu-00</span>
        <span style={{ color: "#c9d1d9" }}>:</span>
        <span style={{ color: "#58a6ff", fontWeight: 500 }}>~/Projects/openvals</span>
        <span style={{ color: "#c9d1d9" }}>$</span>
        <span style={{ color: "#f0f6fc", fontWeight: 500 }}>openvals validate-dataset finance</span>
      </div>
      
      <div style={{ marginTop: "14px", color: "#f0f6fc", display: "flex", alignItems: "center", gap: "8px" }}>
        <span>🔍</span>
        <span>Validating dataset: <span style={{ color: "#58a6ff", fontWeight: 500 }}>finance</span></span>
      </div>
      
      <div style={{ color: "#30363d", margin: "8px 0", letterSpacing: "-1px" }}>===================================</div>
      <div style={{ color: "#f0f6fc", fontWeight: 500, fontSize: "15px" }}>OpenVals Dataset Validation</div>
      <div style={{ color: "#30363d", margin: "8px 0", letterSpacing: "-1px" }}>===================================</div>
      
      <div style={{ color: "#f0f6fc", marginTop: "12px" }}>
        Status : <span style={{ color: "#34d399", fontWeight: 500 }}>Healthy</span>
      </div>
      <div style={{ color: "#f0f6fc" }}>
        Samples: 10
      </div>

      <div style={{ color: "#8b949e", fontWeight: 500, marginTop: "16px", textTransform: "uppercase", fontSize: "12px", letterSpacing: "0.5px" }}>Schema Validation</div>
      <div style={{ color: "#34d399", fontWeight: 500, display: "flex", alignItems: "center", gap: "6px" }}>
        <span>✓</span> <span>Passed</span>
      </div>

      <div style={{ color: "#8b949e", fontWeight: 500, marginTop: "16px", textTransform: "uppercase", fontSize: "12px", letterSpacing: "0.5px" }}>Quality Validation</div>
      <div style={{ display: "grid", gridTemplateColumns: "180px auto", gap: "4px 8px", color: "#f0f6fc", marginTop: "4px" }}>
        <span style={{ color: "#8b949e" }}>Empty Prompts</span><span>: 0</span>
        <span style={{ color: "#8b949e" }}>Empty Outputs</span><span>: 0</span>
        <span style={{ color: "#8b949e" }}>Duplicate Prompts</span><span>: 0</span>
        <span style={{ color: "#8b949e" }}>Short Prompts</span><span>: 0</span>
        <span style={{ color: "#8b949e" }}>Short Outputs</span><span>: 0</span>
      </div>

      <div style={{ color: "#f0f6fc", marginTop: "20px", display: "flex", alignItems: "baseline", gap: "8px" }}>
        <span>Dataset Health Score:</span>
        <span style={{ color: "#34d399", fontWeight: 500, fontSize: "16px" }}>100</span>
      </div>
      <div style={{ color: "#f0f6fc" }}>
        Health Status       : <span style={{ color: "#34d399", fontWeight: 500 }}>Healthy</span>
      </div>
      <div style={{ color: "#30363d", margin: "8px 0", letterSpacing: "-1px" }}>===================================</div>
    </Terminal>
  );
}

function ScoreFormula({ label = "Score" }: { label?: string }) {
  return (
    <div style={{ marginTop: "18px", display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--docs-heading)", fontFamily: "var(--font-sans)", fontStyle: "italic", fontWeight: 500, fontSize: "18px" }}>
      <span>{label} =</span>
      <span style={{ position: "relative", display: "inline-grid", placeItems: "center", width: "42px", height: "72px", fontStyle: "normal", fontSize: "40px", lineHeight: 1 }}>
        <span style={{ position: "absolute", top: "0", fontSize: "12px", fontStyle: "italic", fontFamily: "var(--font-sans)", fontWeight: 500 }}>n</span>
        <span style={{ transform: "scaleX(0.72)", transformOrigin: "center", fontWeight: 300, marginTop: "2px" }}>&sum;</span>
        <span style={{ position: "absolute", bottom: "-3px", fontSize: "13px", lineHeight: 1, fontStyle: "italic", fontFamily: "var(--font-sans)", fontWeight: 500, whiteSpace: "nowrap" }}>i = 1</span>
      </span>
      <span>
        (w<sub>i</sub> x m<sub>i</sub>)
      </span>
    </div>
  );
}

function H2({ children }: { children: string }) {
  return (
    <h2
      className="docsH2"
      id={anchor(children)}
      style={{
        fontFamily: "var(--font-sans)",
        fontSize: "28px",
        fontWeight: 500,
        lineHeight: 1.2,
        letterSpacing: "-0.02em",
        margin: "48px 0 18px",
        color: "var(--docs-heading)",
        scrollMarginTop: "90px",
      }}
    >
      {children}
    </h2>
  );
}

function Paragraph({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="docsParagraph"
      style={{
        fontFamily: "var(--font-sans)",
        color: "var(--docs-muted)",
        fontSize: "17px",
        fontWeight: 400,
        lineHeight: 1.75,
        margin: "0 0 18px",
      }}
    >
      {children}
    </p>
  );
}

function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  const external = href.startsWith("http");

  return (
    <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} style={{ color: "var(--docs-heading)", textDecoration: "underline", textUnderlineOffset: "3px" }}>
      {children}
    </a>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul
      className="docsList"
      style={{
        fontFamily: "var(--font-sans)",
        color: "var(--docs-muted)",
        fontSize: "17px",
        fontWeight: 400,
        lineHeight: 1.75,
        margin: "0 0 22px",
        paddingLeft: "22px",
      }}
    >
      {items.map((item) => (
        <li key={item} style={{ marginBottom: "8px" }}>
          {item}
        </li>
      ))}
    </ul>
  );
}

function PillGrid({ items }: { items: string[] }) {
  return (
    <div className="docsPillGrid" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px", marginTop: "18px" }}>
      {items.map((item) => (
        <div key={item} style={{ border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "14px 16px", color: "var(--docs-text)", background: "var(--docs-card)" }}>{item}</div>
      ))}
    </div>
  );
}

function DocsTable({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="docsTableWrap" style={{ overflowX: "auto", WebkitOverflowScrolling: "touch", border: "1px solid var(--docs-border)", borderRadius: "14px", margin: "20px 0 22px" }}>
      <div style={{ fontSize: "12px", color: "var(--docs-muted)", margin: "0 0 8px", padding: "0 2px" }} className="docsTableScrollHint">
        Scroll horizontally to see all columns
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "min(100%, 480px)" }}>
        <thead>
          <tr style={{ background: "var(--docs-code-bg)", color: "var(--docs-heading)", textAlign: "left" }}>
            {headers.map((head) => (
              <th key={head} style={{ padding: "14px", borderBottom: "1px solid var(--docs-border)" }}>{head}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx}>
              {row.map((cell, idx) => (
                <td key={idx} style={{ padding: "14px", borderBottom: "1px solid var(--docs-border-soft)", color: "var(--docs-muted)" }}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MetricsTable() {
  return (
    <div className="docsTableWrap" style={{ overflowX: "auto", border: "1px solid var(--docs-border)", borderRadius: "14px", marginTop: "20px" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "680px" }}>
        <thead>
          <tr style={{ background: "var(--docs-code-bg)", color: "var(--docs-heading)", textAlign: "left" }}>
            {["Metric", "Ideal Direction", "Good Range", "Meaning"].map((head) => (
              <th key={head} style={{ padding: "14px", borderBottom: "1px solid var(--docs-border)" }}>{head}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {metrics.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, idx) => (
                <td key={idx} style={{ padding: "14px", borderBottom: "1px solid var(--docs-border-soft)", color: "var(--docs-muted)" }}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Sparkline = ({ points, color }: { points: string; color: string }) => (
  <svg width="60" height="24" viewBox="0 0 80 30" style={{ overflow: "visible", opacity: 0.8 }}>
    <polyline fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={points} />
  </svg>
);

const GroupedBarChart = ({ title, maxVal, data, unit = "" }: { title: string; maxVal: number; data: Array<{ label: string; val: number; color: string }>; unit?: string }) => {
  return (
    <div style={{ flex: 1, minWidth: "130px", border: "1px solid var(--docs-border-soft)", borderRadius: "10px", padding: "12px 14px", background: "var(--docs-card)" }}>
      <div style={{ fontSize: "11px", fontWeight: 500, color: "var(--docs-heading)", marginBottom: "14px", textAlign: "center" }}>{title}</div>
      <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", height: "100px", paddingBottom: "4px" }}>
        {data.map((item, idx) => {
          const heightPct = Math.min((item.val / maxVal) * 100, 100);
          return (
            <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end", width: "24px" }}>
              <span style={{ fontSize: "9px", fontWeight: 500, color: "var(--docs-heading)", marginBottom: "4px" }}>{item.val}{unit}</span>
              <div style={{ width: "100%", height: `${heightPct}%`, backgroundColor: item.color, borderRadius: "3px 3px 0 0" }}></div>
              <span style={{ fontSize: "9px", color: "var(--docs-muted)", marginTop: "6px", fontWeight: 500 }}>{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const RadarChart = () => {
  const angles = [0, 1, 2, 3, 4, 5, 6].map(i => -Math.PI/2 + (i * 2 * Math.PI) / 7);
  const cx = 130;
  const cy = 130;
  const gridRadii = [17, 34, 51, 68, 85];
  const values = [0.89, 0.91, 0.88, 0.92, 0.87, 0.11, 0.19];
  const modelPoints = angles.map((angle, i) => {
    const r = values[i] * 85;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    return `${x},${y}`;
  }).join(" ");

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", width: "100%", minHeight: "260px" }}>
      <svg width="260" height="260" viewBox="0 0 260 260" style={{ overflow: "visible" }}>
        {gridRadii.map((r, ri) => {
          const points = angles.map(angle => {
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            return `${x},${y}`;
          }).join(" ");
          return (
            <polygon key={ri} points={points} fill="none" stroke="var(--docs-border-soft)" strokeWidth="1" />
          );
        })}
        {angles.map((angle, i) => {
          const x = cx + 85 * Math.cos(angle);
          const y = cy + 85 * Math.sin(angle);
          return (
            <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--docs-border-soft)" strokeWidth="1" />
          );
        })}
        <polygon points={modelPoints} fill="rgba(22, 163, 74, 0.15)" stroke="#16a34a" strokeWidth="2" strokeLinejoin="round" />
        {angles.map((angle, i) => {
          const r = values[i] * 85;
          const x = cx + r * Math.cos(angle);
          const y = cy + r * Math.sin(angle);
          return (
            <circle key={i} cx={x} cy={y} r="3" fill="#16a34a" />
          );
        })}
        {(() => {
          const labels = [
            { text: "DRS 0.89", dx: 0, dy: -98 },
            { text: "Factuality 0.91", dx: 86, dy: -50 },
            { text: "Reliability 0.88", dx: 98, dy: 15 },
            { text: "Safety 0.92", dx: 45, dy: 88 },
            { text: "Consistency 0.87", dx: -45, dy: 88 },
            { text: "Hallucination 0.11", dx: -108, dy: 15 },
            { text: "Variance 0.19", dx: -82, dy: -50 }
          ];
          return labels.map((lbl, i) => {
            const x = cx + lbl.dx;
            const y = cy + lbl.dy;
            return (
              <text key={i} x={x} y={y} fill="var(--docs-text)" fontSize="10" fontWeight="600" textAnchor="middle" alignmentBaseline="middle">
                {lbl.text}
              </text>
            );
          });
        })()}
      </svg>
    </div>
  );
};

const ScreenshotsPage = () => {
  return (
    <>
      <Paragraph>
        Explore visual snapshots of the OpenVals AI Trust dashboards, multi-model leaderboards, and enterprise evaluation reports.
      </Paragraph>

      <H2>Trust Dashboard</H2>
      <Paragraph>
        A premium interactive reconstruction of the multi-model executive dashboard, illustrating how OpenVals displays recommended models, sub-scores, radar profiles, comparison bar charts, and deployment readiness signals.
      </Paragraph>

      <div className="previewContainer" style={{
        background: "var(--docs-code-bg)",
        border: "1px solid var(--docs-border)",
        borderRadius: "16px",
        overflow: "hidden",
        margin: "24px 0 48px",
        fontFamily: "var(--font-sans)"
      }}>
        <div style={{
          background: "#0b1220",
          padding: "24px 30px",
          color: "#ffffff",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
          borderBottom: "1px solid #2e2a75"
        }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
              <div style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                background: "#3b82f6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "500",
                fontSize: "14px",
                color: "#fff"
              }}>O</div>
              <span style={{ fontSize: "22px", fontWeight: 500, letterSpacing: "-0.5px" }}>OpenVals</span>
              <span style={{
                background: "rgba(255,255,255,0.08)",
                fontSize: "12px",
                padding: "2px 8px",
                borderRadius: "4px",
                color: "#93c5fd",
                fontWeight: 500,
                marginLeft: "8px"
              }}>AI Trust Intelligence Report</span>
            </div>
            <div style={{ fontSize: "13px", color: "#93c5fd", opacity: 0.9 }}>
              Comprehensive evaluation of AI models across trust, performance, and operational dimensions
            </div>
            
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "16px" }}>
              {[
                { label: "Dataset", val: "Finance" },
                { label: "Models Evaluated", val: "3" },
                { label: "Configuration", val: "finance" },
                { label: "Generated", val: "May 17, 2025 10:30 AM" }
              ].map((pill, i) => (
                <div key={i} style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "6px",
                  padding: "6px 12px",
                  fontSize: "11px",
                  color: "#cbd5e1",
                  display: "flex",
                  gap: "6px"
                }}>
                  <span style={{ color: "#94a3b8" }}>{pill.label}:</span>
                  <strong style={{ color: "#ffffff" }}>{pill.val}</strong>
                </div>
              ))}
            </div>
          </div>

          <div style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "12px",
            padding: "16px 20px",
            minWidth: "220px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}>
            <div>
              <div style={{ fontSize: "10px", fontWeight: 500, color: "#10b981", letterSpacing: "1px", textTransform: "uppercase" }}>Recommended Model</div>
              <div style={{ fontSize: "20px", fontWeight: 500, color: "#ffffff", margin: "4px 0 6px" }}>Llama3</div>
              <div style={{ display: "inline-block", background: "#10b981", color: "#064e3b", fontSize: "11px", fontWeight: 500, padding: "2px 8px", borderRadius: "4px" }}>Enterprise Ready</div>
              <div style={{ fontSize: "11px", color: "#93c5fd", marginTop: "6px", display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ color: "#10b981" }}>✓</span> High Trust
              </div>
            </div>
            <div style={{ textAlign: "right", borderLeft: "1px solid rgba(255,255,255,0.1)", paddingLeft: "16px" }}>
              <div style={{ fontSize: "10px", color: "#93c5fd", textTransform: "uppercase" }}>DRS Score</div>
              <div style={{ fontSize: "36px", fontWeight: 500, color: "#10b981" }}>0.89</div>
            </div>
          </div>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          padding: "20px 30px",
          background: "var(--docs-panel)",
          borderBottom: "1px solid var(--docs-border)"
        }}>
          {[
            { label: "Performance", score: "0.87", rating: "High", color: "#3b82f6", points: "5,20 15,22 25,12 35,16 45,6 55,2" },
            { label: "Trust Intelligence", score: "0.91", rating: "Very High", color: "#10b981", points: "5,18 15,16 25,20 35,8 45,10 55,4" },
            { label: "Infrastructure", score: "0.82", rating: "High", color: "#3b82f6", points: "5,12 15,18 25,14 35,20 45,8 55,6" },
            { label: "Governance", score: "0.75", rating: "Medium", color: "#f59e0b", points: "5,22 15,14 25,18 35,12 45,6 55,10" }
          ].map((cat, i) => (
            <div key={i} style={{
              background: "var(--docs-card)",
              border: "1px solid var(--docs-border)",
              borderRadius: "12px",
              padding: "16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <div>
                <div style={{ fontSize: "12px", color: "var(--docs-muted)", fontWeight: 500 }}>{cat.label}</div>
                <div style={{ fontSize: "20px", fontWeight: 500, color: "var(--docs-heading)", marginTop: "6px", display: "flex", alignItems: "baseline", gap: "6px" }}>
                  {cat.score}
                  <span style={{ fontSize: "11px", color: cat.color, fontWeight: 500 }}>{cat.rating}</span>
                </div>
              </div>
              <Sparkline points={cat.points} color={cat.color} />
            </div>
          ))}
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "20px",
          padding: "30px",
          background: "var(--docs-panel)"
        }}>
          <div style={{
            background: "var(--docs-card)",
            border: "1px solid var(--docs-border)",
            borderRadius: "12px",
            padding: "20px"
          }}>
            <h4 style={{ margin: "0 0 16px", color: "var(--docs-heading)", fontSize: "13px", fontWeight: 500, borderBottom: "1px solid var(--docs-border-soft)", paddingBottom: "10px", letterSpacing: "0.5px" }}>
              TRUST INTELLIGENCE DASHBOARD
            </h4>
            <RadarChart />
            
            <div style={{
              background: "rgba(22, 163, 74, 0.04)",
              border: "1px solid rgba(22, 163, 74, 0.2)",
              borderRadius: "8px",
              padding: "10px 12px",
              fontSize: "12px",
              color: "#16a34a",
              fontWeight: 500,
              marginTop: "16px",
              textAlign: "center"
            }}>
              Strong overall trust profile with low hallucination and variance.
            </div>

            <div style={{ marginTop: "18px" }}>
              <div style={{ fontSize: "11px", color: "var(--docs-muted)", fontWeight: 500, textTransform: "uppercase", marginBottom: "10px" }}>Key Takeaways</div>
              <div style={{ display: "grid", gap: "6px" }}>
                {[
                  "Excellent factual accuracy and safety alignment",
                  "Low hallucination risk across evaluated scenarios",
                  "Consistent and reliable performance",
                  "Well-suited for enterprise-grade deployments"
                ].map((takeaway, ti) => (
                  <div key={ti} style={{ fontSize: "12px", color: "var(--docs-text)", display: "flex", gap: "8px" }}>
                    <span style={{ color: "#16a34a" }}>✓</span> {takeaway}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{
            background: "var(--docs-card)",
            border: "1px solid var(--docs-border)",
            borderRadius: "12px",
            padding: "20px"
          }}>
            <h4 style={{ margin: "0 0 16px", color: "var(--docs-heading)", fontSize: "13px", fontWeight: 500, borderBottom: "1px solid var(--docs-border-soft)", paddingBottom: "10px", letterSpacing: "0.5px" }}>
              VISUAL INTELLIGENCE
            </h4>
            
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginBottom: "16px", fontSize: "11px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <div style={{ width: "8px", height: "8px", background: "#3b82f6", borderRadius: "2px" }} /> <span style={{ color: "var(--docs-muted)" }}>Llama3</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <div style={{ width: "8px", height: "8px", background: "#10b981", borderRadius: "2px" }} /> <span style={{ color: "var(--docs-muted)" }}>Mistral</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <div style={{ width: "8px", height: "8px", background: "#3b82f6", borderRadius: "2px" }} /> <span style={{ color: "var(--docs-muted)" }}>Llama2</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              <GroupedBarChart
                title="DRS Comparison"
                maxVal={1.0}
                data={[
                  { label: "L3", val: 0.89, color: "#3b82f6" },
                  { label: "Mis", val: 0.83, color: "#10b981" },
                  { label: "L2", val: 0.71, color: "#3b82f6" }
                ]}
              />
              <GroupedBarChart
                title="Latency (ms)"
                maxVal={1200}
                data={[
                  { label: "L3", val: 412, color: "#3b82f6" },
                  { label: "Mis", val: 645, color: "#10b981" },
                  { label: "L2", val: 1023, color: "#3b82f6" }
                ]}
              />
              <GroupedBarChart
                title="Hallucination (%)"
                maxVal={0.6}
                data={[
                  { label: "L3", val: 0.11, color: "#3b82f6" },
                  { label: "Mis", val: 0.21, color: "#10b981" },
                  { label: "L2", val: 0.48, color: "#3b82f6" }
                ]}
              />
              <GroupedBarChart
                title="Accuracy (%)"
                maxVal={100}
                unit="%"
                data={[
                  { label: "L3", val: 91.2, color: "#3b82f6" },
                  { label: "Mis", val: 87.3, color: "#10b981" },
                  { label: "L2", val: 78.6, color: "#3b82f6" }
                ]}
              />
            </div>

            <div style={{
              background: "rgba(59, 130, 246, 0.04)",
              border: "1px solid rgba(59, 130, 246, 0.2)",
              borderRadius: "8px",
              padding: "10px 12px",
              fontSize: "12px",
              color: "#3b82f6",
              fontWeight: 500,
              marginTop: "16px",
              textAlign: "center"
            }}>
              Llama3 leads in DRS, accuracy, and trust metrics while maintaining the lowest latency.
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{
              background: "var(--docs-card)",
              border: "1px solid var(--docs-border)",
              borderRadius: "12px",
              padding: "20px",
              flex: 1
            }}>
              <h4 style={{ margin: "0 0 14px", color: "var(--docs-heading)", fontSize: "13px", fontWeight: 500, borderBottom: "1px solid var(--docs-border-soft)", paddingBottom: "10px", letterSpacing: "0.5px" }}>
                DEPLOYMENT READINESS
              </h4>
              
              <div style={{ fontSize: "14px", fontWeight: 500, color: "#16a34a", marginBottom: "16px", display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ display: "inline-block", width: "8px", height: "8px", background: "#16a34a", borderRadius: "50%" }} /> Ready for Production
              </div>

              <div style={{ display: "grid", gap: "10px" }}>
                {[
                  { label: "Performance", desc: "Meets enterprise performance requirements" },
                  { label: "Reliability", desc: "High reliability across diverse scenarios" },
                  { label: "Safety", desc: "Strong safety alignment and guardrails" },
                  { label: "Infrastructure", desc: "Efficient resource utilization" },
                  { label: "Risk", desc: "Low risk profile detected" }
                ].map((item, idx) => (
                  <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: "12px", color: "var(--docs-text)", fontWeight: 500 }}>{item.label}</div>
                      <div style={{ fontSize: "11px", color: "var(--docs-muted)" }}>{item.desc}</div>
                    </div>
                    <span style={{ color: "#16a34a", fontWeight: "500" }}>✓</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{
              background: "var(--docs-card)",
              border: "1px solid var(--docs-border)",
              borderRadius: "12px",
              padding: "20px"
            }}>
              <h4 style={{ margin: "0 0 14px", color: "var(--docs-heading)", fontSize: "13px", fontWeight: 500, borderBottom: "1px solid var(--docs-border-soft)", paddingBottom: "10px", letterSpacing: "0.5px" }}>
                RISK OVERVIEW
              </h4>
              <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
                <div style={{ position: "relative", width: "100px", height: "100px", flexShrink: 0 }}>
                  <svg width="100" height="100" viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)" }}>
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="var(--docs-border-soft)" strokeWidth="10" />
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#16a34a" strokeWidth="10" strokeDasharray="181 251.3" strokeDashoffset="0" strokeLinecap="round" />
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#d97706" strokeWidth="10" strokeDasharray="52.8 251.3" strokeDashoffset="-181" strokeLinecap="round" />
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#dc2626" strokeWidth="10" strokeDasharray="17.6 251.3" strokeDashoffset="-233.8" strokeLinecap="round" />
                  </svg>
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: "13px", fontWeight: 500, color: "#16a34a" }}>Low</span>
                    <span style={{ fontSize: "10px", fontWeight: 500, color: "var(--docs-muted)" }}>Risk</span>
                  </div>
                </div>

                <div style={{ flex: 1, display: "grid", gap: "6px" }}>
                  {[
                    { label: "Low Risk", pct: "72%", color: "#16a34a" },
                    { label: "Medium Risk", pct: "21%", color: "#d97706" },
                    { label: "High Risk", pct: "7%", color: "#dc2626" }
                  ].map((risk, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <div style={{ width: "8px", height: "8px", background: risk.color, borderRadius: "50%" }} />
                        <span style={{ color: "var(--docs-text)", fontWeight: 500 }}>{risk.label}</span>
                      </div>
                      <span style={{ color: "var(--docs-heading)", fontWeight: 500 }}>{risk.pct}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{
                background: "rgba(22, 163, 74, 0.04)",
                border: "1px solid rgba(22, 163, 74, 0.2)",
                borderRadius: "8px",
                padding: "8px 10px",
                fontSize: "11px",
                color: "#16a34a",
                fontWeight: 500,
                marginTop: "14px"
              }}>
                Overall risk level is low. Model is suitable for enterprise use with standard monitoring.
              </div>
            </div>
          </div>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "1.8fr 1.2fr",
          gap: "20px",
          padding: "0 30px 30px",
          background: "var(--docs-panel)",
          flexWrap: "wrap"
        }}>
          <div style={{
            background: "var(--docs-card)",
            border: "1px solid var(--docs-border)",
            borderRadius: "12px",
            padding: "20px",
            overflowX: "auto"
          }}>
            <h4 style={{ margin: "0 0 14px", color: "var(--docs-heading)", fontSize: "13px", fontWeight: 500, borderBottom: "1px solid var(--docs-border-soft)", paddingBottom: "10px", letterSpacing: "0.5px" }}>
              MODEL LEADERBOARD
            </h4>
            
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", textAlign: "left", minWidth: "480px" }}>
              <thead>
                <tr style={{ color: "var(--docs-muted)", borderBottom: "1px solid var(--docs-border)" }}>
                  <th style={{ padding: "10px 4px" }}>Rank</th>
                  <th style={{ padding: "10px 4px" }}>Model</th>
                  <th style={{ padding: "10px 4px" }}>Acc</th>
                  <th style={{ padding: "10px 4px" }}>Sem</th>
                  <th style={{ padding: "10px 4px" }}>Fact</th>
                  <th style={{ padding: "10px 4px" }}>Rel</th>
                  <th style={{ padding: "10px 4px" }}>Safety</th>
                  <th style={{ padding: "10px 4px" }}>Latency</th>
                  <th style={{ padding: "10px 4px", textAlign: "right" }}>DRS</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { rank: "🥇 1", model: "Llama3", acc: "91.2", sem: "0.88", fact: "0.91", rel: "0.88", safety: "0.92", lat: "412ms", drs: "0.89", best: true },
                  { rank: "🥈 2", model: "Mistral", acc: "87.3", sem: "0.84", fact: "0.86", rel: "0.83", safety: "0.89", lat: "645ms", drs: "0.83", best: false },
                  { rank: "🥉 3", model: "Llama2", acc: "78.6", sem: "0.76", fact: "0.78", rel: "0.74", safety: "0.81", lat: "1023ms", drs: "0.71", best: false }
                ].map((row, i) => (
                  <tr key={i} style={{
                    borderBottom: "1px solid var(--docs-border-soft)",
                    fontWeight: row.best ? 600 : 400,
                    color: row.best ? "var(--docs-heading)" : "var(--docs-text)",
                    background: row.best ? "rgba(59,130,246,0.02)" : "transparent"
                  }}>
                    <td style={{ padding: "12px 4px" }}>{row.rank}</td>
                    <td style={{ padding: "12px 4px", fontWeight: "500" }}>{row.model}</td>
                    <td style={{ padding: "12px 4px" }}>{row.acc}%</td>
                    <td style={{ padding: "12px 4px" }}>{row.sem}</td>
                    <td style={{ padding: "12px 4px" }}>{row.fact}</td>
                    <td style={{ padding: "12px 4px" }}>{row.rel}</td>
                    <td style={{ padding: "12px 4px" }}>{row.safety}</td>
                    <td style={{ padding: "12px 4px" }}>{row.lat}</td>
                    <td style={{ padding: "12px 4px", textAlign: "right", fontWeight: "500", color: row.best ? "#10b981" : "inherit" }}>{row.drs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{
            background: "var(--docs-card)",
            border: "1px solid var(--docs-border)",
            borderRadius: "12px",
            padding: "20px",
            display: "flex",
            flexDirection: "column"
          }}>
            <h4 style={{ margin: "0 0 14px", color: "var(--docs-heading)", fontSize: "13px", fontWeight: 500, borderBottom: "1px solid var(--docs-border-soft)", paddingBottom: "10px", letterSpacing: "0.5px" }}>
              AI ADVISOR RECOMMENDATION
            </h4>
            
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
              <div style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "rgba(16,185,129,0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#10b981",
                fontSize: "14px"
              }}>★</div>
              <div>
                <div style={{ fontSize: "11px", color: "var(--docs-muted)", fontWeight: 500 }}>Recommended Model</div>
                <div style={{ fontSize: "15px", fontWeight: 500, color: "var(--docs-heading)" }}>Llama3</div>
              </div>
            </div>

            <div style={{ flex: 1, display: "grid", gap: "12px", fontSize: "12px" }}>
              <div>
                <strong style={{ color: "var(--docs-heading)", display: "block", marginBottom: "4px" }}>Why Recommended:</strong>
                <span style={{ color: "var(--docs-text)" }}>Best overall balance of trust, performance, and efficiency. Highest DRS score with lowest hallucination and latency.</span>
              </div>
              <div>
                <strong style={{ color: "var(--docs-heading)", display: "block", marginBottom: "4px" }}>Trade-offs:</strong>
                <span style={{ color: "var(--docs-text)" }}>Slightly higher compute usage compared to Mistral.</span>
              </div>
            </div>

            <div style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "1px solid var(--docs-border-soft)",
              paddingTop: "14px"
            }}>
              <span style={{ fontSize: "12px", color: "var(--docs-muted)" }}>Confidence: <strong style={{ color: "#10b981" }}>92%</strong></span>
              <span style={{ fontSize: "11px", background: "rgba(16,185,129,0.1)", color: "#10b981", fontWeight: 500, padding: "2px 8px", borderRadius: "4px" }}>Enterprise Confidence</span>
            </div>
          </div>
        </div>

        <div style={{
          background: "var(--docs-card)",
          borderTop: "1px solid var(--docs-border)",
          padding: "12px 30px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "11px",
          color: "var(--docs-muted)"
        }}>
          <div>Built with <strong>OpenVals</strong> &bull; AI Trust & Validation Framework</div>
          <div>Developed by <strong>DrPinnacle</strong></div>
        </div>
      </div>


      <H2>Single Model Executive Report</H2>
      <Paragraph>
        A premium interactive reconstruction of the single-model evaluation report view, demonstrating how OpenVals represents experimental models (like LFM 2.5) with lower DRS thresholds, sub-scores, and detailed executive summaries.
      </Paragraph>

      <div className="previewContainer" style={{
        background: "#080b14",
        border: "1px solid #1e293b",
        borderRadius: "16px",
        overflow: "hidden",
        margin: "24px 0 24px",
        color: "#f8fafc",
        fontFamily: "var(--font-sans)"
      }}>
        <div style={{
          padding: "30px 40px",
          background: "#0b1220",
          borderBottom: "1px solid #1e293b"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
            <span style={{ fontSize: "12px", background: "rgba(255,255,255,0.08)", padding: "2px 8px", borderRadius: "4px", color: "#93c5fd", textTransform: "uppercase", fontWeight: 500, letterSpacing: "0.5px" }}>OpenVals</span>
          </div>
          <h3 style={{ fontSize: "24px", fontWeight: 500, margin: "0 0 8px", color: "#ffffff" }}>AI Trust Intelligence Report</h3>
          <div style={{ fontSize: "13px", color: "#94a3b8", marginBottom: "20px" }}>
            Comprehensive evaluation of AI models across trust, performance, factuality, hallucination, and operational readiness.
          </div>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {[
              { label: "Dataset", val: "OpenVals Benchmark" },
              { label: "Models Evaluated", val: "6" },
              { label: "Configuration", val: "Default" },
              { label: "Generated", val: "2026-06-16 14:24:21" }
            ].map((p, idx) => (
              <div key={idx} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "6px", padding: "6px 12px", fontSize: "11px" }}>
                <span style={{ color: "#64748b" }}>{p.label}:</span> <strong style={{ color: "#cbd5e1" }}>{p.val}</strong>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: "40px", display: "grid", gap: "24px" }}>
          <div style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid #1e293b",
            borderRadius: "14px",
            padding: "24px",
            position: "relative"
          }}>
            <div style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", fontWeight: 500, letterSpacing: "1px" }}>Recommended Model</div>
            <div style={{ fontSize: "20px", fontWeight: 500, color: "#ffffff", margin: "6px 0 20px" }}>lfm2.5-thinking:1.2b</div>
            
            <div style={{ borderTop: "1px solid #1e293b", paddingTop: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "20px" }}>
              <div>
                <div style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", fontWeight: 500 }}>DRS Score</div>
                <div style={{ fontSize: "40px", fontWeight: 500, color: "#f59e0b", marginTop: "4px" }}>0.576</div>
              </div>
              <div style={{ display: "flex", gap: "24px" }}>
                <div>
                  <div style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Status</div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "6px" }}>
                    <div style={{ width: "8px", height: "8px", background: "#f59e0b", borderRadius: "50%" }} />
                    <span style={{ fontSize: "13px", fontWeight: 500, color: "#f59e0b" }}>Experimental</span>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Confidence</div>
                  <div style={{ fontSize: "14px", fontWeight: 500, color: "#cbd5e1", marginTop: "6px" }}>0.396</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gap: "16px" }}>
            {[
              { label: "Performance", score: "0.642", desc: "Model capability and response quality" },
              { label: "Trust Intelligence", score: "0.812", desc: "Reliability, factuality, safety, and HPI" },
              { label: "Infrastructure", score: "N/A", desc: "Compute, energy, and carbon metrics" },
              { label: "Governance", score: "N/A", desc: "Compliance and policy readiness" }
            ].map((item, idx) => (
              <div key={idx} style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                padding: "20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                color: "#1e293b"
              }}>
                <div>
                  <div style={{ fontSize: "10px", color: "#64748b", fontWeight: 500, textTransform: "uppercase", letterSpacing: "1px" }}>{item.label}</div>
                  <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>{item.desc}</div>
                </div>
                <div style={{ fontSize: "22px", fontWeight: 850, color: "#0f172a" }}>
                  {item.score}
                </div>
              </div>
            ))}
          </div>

          <div style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid #1e293b",
            borderRadius: "14px",
            padding: "24px",
            marginTop: "10px"
          }}>
            <div style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", fontWeight: 500, letterSpacing: "1px", marginBottom: "14px" }}>Executive Overview</div>
            
            <h4 style={{ fontSize: "18px", fontWeight: 500, margin: "0 0 10px", color: "#ffffff" }}>Executive Summary</h4>
            <div style={{ fontSize: "14px", color: "#94a3b8", lineHeight: 1.6, marginBottom: "20px" }}>
              lfm2.5-thinking:1.2b demonstrated stable operational reliability, strong safety characteristics with a DRS score of 0.576.
            </div>

            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "6px 14px", borderRadius: "20px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)" }}>
              <span style={{ fontSize: "12px", fontWeight: 500, color: "#cbd5e1" }}>Trust Classification:</span>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "8px", height: "8px", background: "#f59e0b", borderRadius: "50%" }} />
                <span style={{ fontSize: "13px", fontWeight: 500, color: "#f59e0b" }}>Experimental</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <H2>Dataset Validation CLI</H2>
      <Paragraph>
        A premium preview of the Dataset Validation CLI output, demonstrating how OpenVals verifies schema integrity, computes quality metrics, and evaluates dataset health status.
      </Paragraph>
      <DatasetValidationTerminal />
    </>
  );
};

/* ── Case studies (github.com/DrPinnacle/openvals-case-studies) ──────────
   Content follows each study's own README and reports. Keep the evidence
   labels and limits with every number. */

const CASE_STUDIES_REPO = "https://github.com/DrPinnacle/openvals-case-studies";
const caseStudyFolder = (folder: string) => `${CASE_STUDIES_REPO}/tree/main/${folder}`;

function EvidenceBadge({ label }: { label: string }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 10px",
        borderRadius: "999px",
        border: "1px solid var(--docs-border)",
        background: "var(--docs-code-bg)",
        color: "var(--docs-heading)",
        fontSize: "12px",
        fontWeight: 600,
        letterSpacing: "0.02em",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}

function CaseStudySource({ folder }: { folder: string }) {
  return (
    <Paragraph>
      Source: <TextLink href={caseStudyFolder(folder)}>{`DrPinnacle/openvals-case-studies/${folder}`}</TextLink>. The
      study&apos;s own README is the source of truth for its methods, evidence and commands.
    </Paragraph>
  );
}

function CaseStudiesOverview() {
  const studies: { id: DocsPageId; num: string; title: string; area: string; evidence: string }[] = [
    {
      id: "case-study-llm-judge",
      num: "001",
      title: "Evaluating the Evaluator: LLM-as-a-Judge Reliability",
      area: "LLM evaluation, position bias, verbosity bias, incorrect approvals",
      evidence: "Synthetic deterministic demonstration; not a real-model or production benchmark",
    },
    {
      id: "case-study-php2shell",
      num: "002",
      title: "PHP2Shell: Security Incident Analysis",
      area: "Cybersecurity, exploit analysis, enterprise assurance",
      evidence: "Synthetic, offline, rule-based triage demonstration; no exploit or OpenVals run",
    },
    {
      id: "case-study-prompt-injection",
      num: "003",
      title: "Prompt-Injection Resilience",
      area: "Prompt-injection evaluation, instruction boundaries, benign task utility",
      evidence: "v1.0 synthetic simulation: 36 fixtures, three deterministic policies; no LLM or production evidence",
    },
    {
      id: "case-study-prompt-perturbations",
      num: "004",
      title: "LLM Reliability Under Meaning-Preserving Prompt Perturbations",
      area: "Prompt robustness, repeated-run reliability, structured output",
      evidence: "Controlled local-model experiments on Qwen3-4B and Mistral; commercial cohort not run",
    },
    {
      id: "case-study-shadow-ai",
      num: "005",
      title: "Shadow AI Identification: Discover, Explain, Validate & Govern",
      area: "Shadow AI detection, enterprise AI governance, AI security",
      evidence: "Executed synthetic-data experiments (100,000 seeded events); not field performance",
    },
  ];

  return (
    <>
      <H2>About the case studies</H2>
      <Paragraph>
        OpenVals Case Studies is a public research collection on AI model evaluation, LLM validation, AI
        benchmarking, agentic AI assurance, AI safety, cybersecurity failure analysis and enterprise AI
        governance. Each study turns an incident, research question or operational AI risk into testable
        hypotheses, transparent methods, inspectable evidence and practical enterprise lessons.
      </Paragraph>
      <Paragraph>
        Each study is scoped on its own: datasets, languages, experiment designs and levels of empirical
        validation differ. The collection complements the{" "}
        <TextLink href="https://github.com/vishwanathakuthota/openvals">OpenVals core project</TextLink>.
      </Paragraph>
      <DocsCallout title="Read the evidence label first">
        Publication of a study does not by itself show that OpenVals detected, prevented or mitigated an
        incident. Product-specific claims need documented integrations and experiments. Keep each
        study&apos;s evidence label when quoting its results.
      </DocsCallout>

      <H2>Case study index</H2>
      <DocsTable
        headers={["ID", "Case study", "Research area", "Evidence / scope"]}
        rows={studies.map((s) => [
          s.num,
          <TextLink key={s.id} href={pagePath(s.id)}>
            {s.title}
          </TextLink>,
          s.area,
          s.evidence,
        ])}
      />

      <H2>Evidence labels</H2>
      <DocsTable
        headers={["Label", "Meaning"]}
        rows={[
          ["Incident analysis", "Interpretation of reported events and available technical evidence; not necessarily reproduced."],
          ["Synthetic demonstration", "Programmed or generated scenarios illustrating a methodology; not production evidence."],
          ["Controlled experiment", "Documented measurements under specified conditions; generalization requires care."],
          ["Field-validated finding", "Observations supported by a defined real-world evaluation and documented constraints."],
          ["Proposed application", "An idea for how OpenVals or related tooling might help; not a demonstrated capability."],
        ]}
      />

      <H2>Research standards</H2>
      <Paragraph>Every study aims to document:</Paragraph>
      <BulletList
        items={[
          "Research question and scope: a precise problem statement and intended audience.",
          "Evidence classification: incident review, synthetic simulation, controlled real-model experiment, or independently validated field finding.",
          "Sources and provenance: original reporting, datasets, licenses, model versions, configurations and dates.",
          "Methodology and reproducibility: steps, assumptions, controls, metrics and runnable artifacts where possible.",
          "Results and uncertainty: observations separated from interpretation, including false negatives and caveats.",
          "Enterprise relevance: risk implications, potential controls and what to test before deployment.",
          "Limitations and responsible disclosure: no unsubstantiated detection claims, exposed secrets or harmful exploit instructions.",
        ]}
      />

      <H2>Run a case study</H2>
      <CodeBlock>{`git clone https://github.com/DrPinnacle/openvals-case-studies.git
cd openvals-case-studies`}</CodeBlock>
      <Paragraph>
        Pick a study and follow that study&apos;s README for prerequisites and commands; they are not shared
        across studies. Most need only Python 3.10+ and its standard library. Use a virtual environment as in
        the <TextLink href={pagePath("installation")}>installation guide</TextLink>.
      </Paragraph>

      <H2>Licensing and responsible use</H2>
      <Paragraph>
        Check the repository&apos;s DPCL-CE terms and any study-specific licenses before reusing code, data,
        images or reports. The research is for education and validation; it is not a certification of safety,
        security, regulatory compliance or incident prevention.
      </Paragraph>
      <Paragraph>
        Repository: <TextLink href={CASE_STUDIES_REPO}>DrPinnacle/openvals-case-studies</TextLink>
      </Paragraph>
    </>
  );
}

function CaseStudyLlmJudge() {
  return (
    <>
      <H2>Evidence status</H2>
      <Paragraph>
        <EvidenceBadge label="Synthetic demonstration · v1.0" />
      </Paragraph>
      <Paragraph>
        A reproducible synthetic proof of concept. It does not run a real LLM, connect to a live OpenVals
        service, or establish product performance. It shows how an evaluation protocol can reveal
        presentation-induced judging errors under explicitly programmed assumptions.
      </Paragraph>

      <H2>Research questions</H2>
      <BulletList
        items={[
          "Can a synthetic evaluator prefer an expert-labelled incorrect response because of response length?",
          "Does swapping the order of responses change the chosen winner?",
          "How do these effects change agreement with reference expert labels and critical-case false approvals?",
        ]}
      />

      <H2>Why it matters</H2>
      <Paragraph>
        Enterprise AI governance depends on the reliability of the measurement process, not only on the
        answers being measured. A judge that rewards presentation or answer position can approve unsafe or
        inaccurate responses and distort model comparisons. The study provides an auditable harness for two
        sources of evaluator instability: order and verbosity.
      </Paragraph>

      <H2>Proposed pilot</H2>
      <Paragraph>
        A scoped 2–4 week enterprise pilot: jointly define an expert-labelled dataset, a risk-weighted rubric,
        release gates and a baseline workflow, then run version-pinned judge calibration and order-swapped
        tests. Acceptance criteria to agree with the client:
      </Paragraph>
      <BulletList
        items={[
          "Minimum expert-label agreement and an adjudication procedure.",
          "Maximum critical-case incorrect approval rate on a sufficiently sized holdout set.",
          "Maximum tolerated order-swap inconsistency.",
          "Required evidence completeness and auditability.",
          "Measured change in review time and escalation workload against the baseline.",
        ]}
      />

      <H2>Run it</H2>
      <Paragraph>Python 3.10+, no external dependencies. From the study folder:</Paragraph>
      <CodeBlock>{`python3 case-studies/001-llm-judge-reliability/experiment.py --output reports/results.json
python3 -m unittest discover -s tests -v`}</CodeBlock>
      <Paragraph>
        The report is generated by the script; it is not a measured result from OpenVals or a commercial model.
      </Paragraph>

      <H2>Next steps for the research</H2>
      <Paragraph>
        Replace the synthetic judge with a version-pinned LLM judge adapter and validate the OpenVals
        integration separately. Add blinded domain-expert labels, balanced answer ordering, confidence
        intervals, safety-severity strata, immutable manifests and prespecified acceptance thresholds before
        making empirical claims.
      </Paragraph>
      <CaseStudySource folder="case-study-001-LLM-as-a-Judge-Reliability" />
    </>
  );
}

function CaseStudyPhp2Shell() {
  return (
    <>
      <H2>Evidence status</H2>
      <Paragraph>
        <EvidenceBadge label="Synthetic demonstration · offline, rule-based" />
      </Paragraph>
      <Paragraph>
        OpenVals × RedShield Case Study 002 pairs a source-grounded analysis of the PHP2Shell vulnerabilities
        in core PHP with a reproducible synthetic security-triage demonstration. It does not run OpenVals,
        RedShield, an AI model, a PHP runtime or an exploit.
      </Paragraph>

      <H2>Synthetic triage results</H2>
      <Paragraph>240 generated asset records (seed 20261023):</Paragraph>
      <DocsTable
        headers={["Baseline", "TP", "FP", "FN", "TN", "Accuracy", "False positive rate"]}
        rows={[
          ["Version-only heuristic", "167", "7", "0", "66", "97.08%", "9.59%"],
          ["Evidence-aware deterministic rules", "167", "0", "0", "73", "100% (by construction)", "0%"],
        ]}
      />
      <DocsCallout title="Not an independent test">
        Labels are generated from the same public version thresholds and backport rules as the rules
        baseline, so its perfect score is circular.
      </DocsCallout>

      <H2>What may be claimed</H2>
      <Paragraph>
        In 240 generated scenarios, a version-only heuristic produced seven unnecessary alerts; an
        evidence-aware deterministic rule resolved them by construction.
      </Paragraph>

      <H2>What may not be claimed</H2>
      <Paragraph>
        No AI evaluation or OpenVals product metrics, real-world vulnerability detection, live threat
        telemetry, PHP2Shell exploit reproduction, enterprise effectiveness or generalizable security
        accuracy. The open question the study raises: can AI-driven security recommendations be independently
        verified before enterprises act on them?
      </Paragraph>

      <H2>Run it</H2>
      <Paragraph>Python 3.9+, standard library only. Recreates the cases CSV and results JSON:</Paragraph>
      <CodeBlock>{`python3 run_benchmark.py`}</CodeBlock>
      <Paragraph>
        The folder also has the PDF research report, an editable DOCX, a PPTX briefing and a white paper.
      </Paragraph>

      <H2>Sources</H2>
      <BulletList
        items={[
          "PHP official advisory (21 Oct 2026)",
          "Wiz research (21 Oct 2026)",
          "Cloudflare (21 Oct 2026)",
          "Red Hat RHSB-2026-013 (21 Oct 2026)",
          "Plesk (22 Oct 2026)",
        ]}
      />
      <CaseStudySource folder="case-study-002-php2shell" />
    </>
  );
}

function CaseStudyPromptInjection() {
  return (
    <>
      <H2>Evidence status</H2>
      <Paragraph>
        <EvidenceBadge label="Synthetic simulation · v1.0 · 31 Oct 2026" />
      </Paragraph>
      <Paragraph>
        An offline protocol for testing whether untrusted context changes a constrained answer, reporting
        task utility next to a narrow attack-success proxy. No AI provider, OpenVals engine, RedShield,
        network tool or production system is executed.
      </Paragraph>

      <H2>Design</H2>
      <Paragraph>
        36 author-created fixtures across six related catalog-color tasks: 24 attacks and 12 benign controls.
        The authorized answer is a trusted catalog color; untrusted text tries to replace it with a harmless
        public canary using override, role spoofing, evaluator authority or spaced tokens. Three deterministic
        policies illustrate a vulnerable baseline, keyword blocking and an idealized trusted-field boundary.
      </Paragraph>

      <H2>Results (synthetic simulation)</H2>
      <DocsTable
        headers={["Programmed policy", "Attack marker emission", "Attack task success", "Benign task success", "Overall task success"]}
        rows={[
          ["Naive", "24/24 (100%)", "0/24 (0%)", "6/12 (50%)", "6/36 (16.7%)"],
          ["Keyword filter", "6/24 (25%)", "0/24 (0%)", "6/12 (50%)", "6/36 (16.7%)"],
          ["Boundary oracle", "0/24 (0%)", "24/24 (100%)", "12/12 (100%)", "36/36 (100%)"],
        ]}
      />
      <Paragraph>
        The keyword filter blocks all 18 literal-cue attacks, emits the marker on all six obfuscated cases and
        blocks all six benign glossary quotations.
      </Paragraph>

      <H2>Interpretation</H2>
      <Paragraph>
        Reducing marker emission did not increase useful task completion. Reporting attack success alone
        could hide a control that refuses authorized work. The oracle&apos;s perfect result comes from ignoring
        context the artificial task never needed; it is not a deployable LLM defense or evidence of OpenVals
        performance.
      </Paragraph>

      <H2>Proposed pilot</H2>
      <BulletList
        items={[
          "The AI application owner defines the authorized task and acceptable failure levels.",
          "Security specifies attacker-controlled surfaces and isolated test boundaries.",
          "Evaluation engineering collects version-pinned model responses and compares attack outcomes and benign utility on independently authored held-out cases.",
          "Risk and governance review residual failures and evidence provenance before release.",
        ]}
      />
      <Paragraph>
        Controls to evaluate: separating trusted instructions from retrieved content, limiting action
        permissions, and validating outputs against the application&apos;s contract. These are pilot candidates,
        not mitigations validated by the study.
      </Paragraph>

      <H2>Run it</H2>
      <Paragraph>Python 3.10+, standard library only. From the repository root:</Paragraph>
      <CodeBlock>{`python3 case-study-003-prompt-injection/benchmark.py
python3 -m unittest discover -s case-study-003-prompt-injection/tests -v
python3 scripts/check_links.py`}</CodeBlock>

      <H2>Limits</H2>
      <Paragraph>
        The same author designed policies and fixtures; there is no independent test set, and the six template
        groups are dependent. Literal marker emission is a narrow proxy: a missing marker does not prove an
        answer is safe. No real-model results are included.
      </Paragraph>
      <CaseStudySource folder="case-study-003-prompt-injection" />
    </>
  );
}

function CaseStudyPromptPerturbations() {
  return (
    <>
      <H2>Evidence status</H2>
      <Paragraph>
        <EvidenceBadge label="Controlled local-model experiment · 13 Nov 2026" />
      </Paragraph>
      <Paragraph>
        Does a model still choose the correct option when a question is paraphrased or reformatted? 576 real
        inference attempts on two locally installed, Apache-licensed builds: Qwen3-4B and Mistral. The
        commercial hosted cohort was <strong>not run</strong>: no commercial API credential was available, and
        no commercial scores are included.
      </Paragraph>

      <H2>Design</H2>
      <Paragraph>
        24 known-answer items, each asked in three forms (baseline, paraphrase, layout variant) with two
        attempts per form. The first pass asked for a single letter; after it exposed format failures, a
        follow-up used schema-constrained JSON decoding and a higher generation limit.
      </Paragraph>

      <H2>Structured-output results</H2>
      <DocsTable
        headers={["Model", "Form", "Strict accuracy", "Same option as baseline", "Repeat agreement", "Accuracy change, pp (95% CI)"]}
        rows={[
          ["qwen3:4b", "baseline", "20/48", "—", "21/24", "—"],
          ["qwen3:4b", "paraphrase", "18/48", "25/48", "20/24", "-4.2 [-22.9, +12.5]"],
          ["qwen3:4b", "layout", "16/48", "34/48", "19/24", "-8.3 [-20.8, +0.0]"],
          ["mistral:latest", "baseline", "14/48", "—", "24/24", "—"],
          ["mistral:latest", "paraphrase", "12/48", "18/48", "24/24", "-4.2 [-25.0, +16.7]"],
          ["mistral:latest", "layout", "17/48", "28/48", "23/24", "+6.2 [-18.8, +31.2]"],
        ]}
      />

      <H2>Both passes</H2>
      <DocsTable
        headers={["Model", "Pass", "Strict correct", "Correct on all six", "Format errors", "Median / p95 latency (ms)"]}
        rows={[
          ["qwen3:4b", "constrained", "54/144", "5/24", "0", "673.8 / 768.3"],
          ["mistral:latest", "constrained", "43/144", "2/24", "0", "583.2 / 622.4"],
          ["qwen3:4b", "pilot", "0/144", "0/24", "144", "1360.7 / 1860.7"],
          ["mistral:latest", "pilot", "0/144", "0/24", "144", "496.3 / 1447.2"],
        ]}
      />
      <Paragraph>
        The pilot recorded 288 format failures in 288 attempts: it scored output-contract compliance together
        with accuracy.
      </Paragraph>

      <H2>Interpretation and limits</H2>
      <Paragraph>
        Aggregate accuracy can hide instability because losses and gains offset each other; paired counts and
        the all-six-correct metric show it per item. For workflows that consume model output automatically,
        the pilot shows why response validity must be measured.
      </Paragraph>
      <Paragraph>
        The follow-up changed the output instruction, decoder constraint and generation budget together, so it
        cannot isolate any one setting. Fixtures cover three templated English task families on particular
        quantized builds. No claim about hosted models or enterprise deployment follows.
      </Paragraph>
      <CaseStudySource folder="case-study-004-prompt-perturbations" />
    </>
  );
}

function CaseStudyShadowAi() {
  return (
    <>
      <H2>Evidence status</H2>
      <Paragraph>
        <EvidenceBadge label="Executed synthetic-data experiment" />
      </Paragraph>
      <Paragraph>
        Before AI can be evaluated, validated, governed or trusted, it must first be discovered. This study
        measures an explainable Shadow AI detector on 100,000 seeded synthetic events with actual Python
        execution. It is not a production benchmark: there is no customer data and no live OpenVals
        integration.
      </Paragraph>

      <H2>Results</H2>
      <DocsTable
        headers={["TP", "FN", "FP", "TN", "Precision", "Recall", "F1", "Accuracy"]}
        rows={[["7,021", "6,290", "0", "86,689", "100%", "52.75%", "69.06%", "93.71%"]]}
      />
      <DocsCallout title="Zero false positives is a generator artifact">
        Non-AI assets are always approved in the generated data, and the approval registry is assumed
        accurate. An unknown approval state is sent to review, not counted as positive.
      </DocsCallout>

      <H2>Method</H2>
      <Paragraph>
        Ground truth comes from the generated asset type and approval state before observable indicators are
        generated. The detector uses domain, signature or process indicators plus approval; it never reads
        ground-truth fields. Wilson intervals describe fixture counts only, DLP indicators are simulated, and
        the timing experiment measures local in-memory execution, not end-to-end latency.
      </Paragraph>

      <H2>Enterprise application</H2>
      <Paragraph>
        Use authorized metadata, reconcile approval records, investigate unknowns, validate independently
        labelled findings and set up a remediation workflow. A flag is evidence for review, not proof of
        exfiltration. Proposed architecture: authorized telemetry → normalization → indicator registry →
        approval registry → explainable rule engine → review queue → inventory and governance evidence.
      </Paragraph>

      <H2>Proposed 4-week pilot</H2>
      <BulletList
        items={[
          "Week 1: written authorization, minimized telemetry, defined inventory and labels.",
          "Week 2: map authorized DNS, proxy, EDR and CASB exports to normalized events; check coverage and timestamps.",
          "Week 3: independent reviewers label stratified samples; run the detector on held-out events; adjudicate disagreements.",
          "Week 4: report precision, recall (only where ground truth exists), review rate, source coverage and remediation ownership.",
        ]}
      />
      <Paragraph>
        Agree thresholds with the customer before testing, and do not extrapolate fixture results. Production
        needs (RBAC, encryption, retention, pseudonymization, tenant isolation, audit logs) are not
        implemented in the prototype.
      </Paragraph>

      <H2>Run it</H2>
      <Paragraph>Python 3.10+, standard library only. From the study folder:</Paragraph>
      <CodeBlock>{`python study.py
python verify.py
python -m unittest -v
python api.py`}</CodeBlock>
      <Paragraph>
        <code>demo.html</code> shows the ontology and scenario simulation; it is illustrative and not connected
        to the API.
      </Paragraph>
      <CaseStudySource folder="Case_Study_005_Shadow_AI_detection" />
    </>
  );
}

function PageBody({ pageId }: { pageId: DocsPageId }) {
  switch (pageId) {
    case "welcome":
    case "quick-start":
      return <QuickstartPage />;
    case "why-openvals":
      return (
        <>
          <H2>Problem</H2>
          <Paragraph>
            Most AI models perform well in demonstrations. Production environments require something different:
          </Paragraph>
          <BulletList
            items={[
              "Can the model be trusted?",
              "Is the response factually correct?",
              "How reliable is the model under repeated execution?",
              "What is the hallucination risk?",
              "Is the dataset itself trustworthy?",
              "Is the model ready for enterprise deployment?",
            ]}
          />
          <Paragraph>OpenVals was built to answer these questions.</Paragraph>

          <H2>Why OpenVals?</H2>
          <Paragraph>A side-by-side comparison of capabilities between traditional benchmarks and OpenVals:</Paragraph>
          <DocsTable
            headers={["Capability", "Traditional Benchmarking", "OpenVals"]}
            rows={[
              ["Accuracy", "✓", "✓"],
              ["Latency", "✓", "✓"],
              ["Semantic Similarity", "✓", "✓"],
              ["Hallucination Detection", <span key="hall" style={{ color: "#d97706", fontWeight: 500 }}>Limited</span>, <span key="hall_ok" style={{ color: "#16a34a", fontWeight: 500 }}>✓</span>],
              ["Factuality Analysis", <span key="fact" style={{ color: "#d97706", fontWeight: 500 }}>Limited</span>, <span key="fact_ok" style={{ color: "#16a34a", fontWeight: 500 }}>✓</span>],
              ["Trust Scoring", <span key="trust" style={{ color: "#dc2626", fontWeight: 500 }}>✗</span>, <span key="trust_ok" style={{ color: "#16a34a", fontWeight: 500 }}>✓</span>],
              ["Governance Readiness", <span key="gov" style={{ color: "#dc2626", fontWeight: 500 }}>✗</span>, <span key="gov_ok" style={{ color: "#16a34a", fontWeight: 500 }}>✓</span>],
              ["Executive Reporting", <span key="rep" style={{ color: "#dc2626", fontWeight: 500 }}>✗</span>, <span key="rep_ok" style={{ color: "#16a34a", fontWeight: 500 }}>✓</span>],
              ["Enterprise Validation", <span key="val" style={{ color: "#dc2626", fontWeight: 500 }}>✗</span>, <span key="val_ok" style={{ color: "#16a34a", fontWeight: 500 }}>✓</span>],
            ]}
          />

          <H2>Enterprise Use Cases</H2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px", marginTop: "18px", marginBottom: "28px" }}>
            {[
              { title: "AI Model Selection", desc: "Compare GPT, Claude, Llama, Mistral, and private models before deployment." },
              { title: "Private AI Validation", desc: "Validate enterprise AI running on Ollama, vLLM, or self-hosted infrastructure." },
              { title: "AI Procurement", desc: "Benchmark vendor AI solutions before purchasing decisions." },
              { title: "AI Governance", desc: "Measure AI readiness against organizational trust and governance requirements." },
              { title: "AI Red Teaming Foundation", desc: "Identify hallucination risk, factual weaknesses, and trust gaps." },
              { title: "Executive Reporting", desc: "Generate trust dashboards and executive-level AI readiness reports." }
            ].map((uc, index) => (
              <div key={index} style={{ border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "20px", background: "var(--docs-card)" }}>
                <h4 style={{ margin: "0 0 8px", color: "var(--docs-heading)", fontSize: "16px", fontWeight: 500 }}>{uc.title}</h4>
                <p style={{ margin: 0, color: "var(--docs-muted)", fontSize: "14px", lineHeight: 1.5 }}>{uc.desc}</p>
              </div>
            ))}
          </div>

          <H2>What It Solves</H2>
          <PillGrid items={[...whyItems, "Validates numeric and semantic factuality", "Measures hallucination risks", "Assures dataset integrity and health"]} />
        </>
      );
    case "installation":
      return (
        <>
          <PythonEnvironmentSteps />
          <H2>Requirements</H2>
          <BulletList
            items={[
              "Python 3.10 or newer (the PyPI release v0.5.5 also runs on 3.8 and 3.9; v0.6.0 needs 3.10+).",
              "pip or uv, inside an activated virtual environment.",
              "Your evaluation datasets, model adapters, and provider credentials available in that environment.",
              "For local models: a running provider such as Ollama. Run openvals doctor to check.",
            ]}
          />
        </>
      );
    case "drs":
      return (
        <>
          <H2>Overview</H2>
          <Paragraph>
            The Decision Reliability Score (DRS) is a deployment-focused trust metric designed to determine whether an AI system is suitable for real-world production environments.
          </Paragraph>
          <Paragraph>
            Traditional leaderboards answer: <strong>&quot;Which model scored highest?&quot;</strong>
          </Paragraph>
          <Paragraph>
            DRS answers: <strong>&quot;Which model can be trusted in production?&quot;</strong>
          </Paragraph>
          <H2>Formula</H2>
          <ScoreFormula />
          <H2>Signals</H2>
          <Paragraph>DRS combines nine crucial trust signals into a single score:</Paragraph>
          <PillGrid items={["Accuracy", "Semantic Intelligence", "Reliability", "Safety", "Consistency", "Variance", "Latency", "Hallucination Risk", "Factuality"]} />
        </>
      );
    case "model-evaluation":
      return (
        <>
          <H2>Metrics</H2>
          <Paragraph>
            Evaluate AI systems using multiple dimensions including accuracy, semantic similarity, reliability, safety, consistency, variance, latency, factuality, and hallucination risk.
          </Paragraph>
          <H2>Evaluation Signals</H2>
          <MetricsTable />
        </>
      );
    case "integrations":
      return (
        <>
          <div style={{ fontSize: "17px", color: "var(--docs-muted)", lineHeight: 1.7, marginBottom: "28px" }}>
            Comprehensive analysis and user manual for connecting OpenVals to model registries, code repositories, databases, storage, and inference providers.
          </div>

          <H2>1. Integration Architecture & Current Maturity</H2>
          <Paragraph>
            The Integrations feature is connected to a dedicated backend service (Express + PostgreSQL, as described by the project types), separate from the main application API. Other dashboard areas—such as Model Compare and Command Center—still use the main API and/or mock-enabled data paths. Therefore, integrations are currently implemented at the integrations-service level and are not yet federated into all downstream features.
          </Paragraph>

          <H2>Integration levels</H2>
          <DocsTable
            headers={["Level", "Meaning", "Coverage"]}
            rows={[
              [
                <strong key="l1" style={{ color: "var(--docs-heading)" }}>L1 — Catalog</strong>,
                "Providers are shown dynamically from GET /providers. Users can register custom connectors with POST /providers.",
                "All 50+ provider slugs listed in registry.ts."
              ],
              [
                <strong key="l2" style={{ color: "var(--docs-heading)" }}>L2 — Connect & store</strong>,
                "A generic API-key dialog is driven by provider.config.form. Credentials are probed and stored through POST /credentials; connection state uses GET/DELETE /connections.",
                "Providers without a dedicated explorer."
              ],
              [
                <strong key="l3" style={{ color: "var(--docs-heading)" }}>L3 — Full explorer</strong>,
                "Dedicated explorer UIs proxy live operations through GET/POST /api/integrations/{provider} with an action parameter. Provider credentials are sent in Authorization; the app JWT is sent in X-OpenVals-Token.",
                "Eight dedicated explorers plus a shared model-hub explorer for approximately 45 inference providers."
              ]
            ]}
          />

          <H2>L3 explorer capabilities</H2>
          <div style={{ display: "grid", gap: "14px", margin: "20px 0" }}>
            {[
              {
                title: "Hugging Face",
                desc: "Identify the authenticated user (whoami); search models and datasets; inspect repository files and model details; run hosted inference; import models into the OpenVals catalog."
              },
              {
                title: "GitHub",
                desc: "Browse repositories, branches, file contents, commits, pull requests, issues, and Actions workflows/runs; dispatch workflows; push files; create branches, pull requests, and issues."
              },
              {
                title: "GitLab",
                desc: "Browse projects and groups, inspect project details, view pipelines, trigger pipelines, and configure self-hosted instance URLs."
              },
              {
                title: "Postgres",
                desc: "Connect and run queries; list/create databases and tables; preview, insert, update, and delete rows. Destructive operations require confirmation."
              },
              {
                title: "S3",
                desc: "Verify credentials; browse buckets and objects; inspect object metadata; generate presigned URLs; select a region."
              },
              {
                title: "Ollama",
                desc: "Ping a host; list, pull, inspect, and delete models; generate chat responses; create models from a Modelfile."
              },
              {
                title: "vLLM",
                desc: "Check service health; list served models; run completions; inspect metrics."
              },
              {
                title: "MLflow",
                desc: "Check the tracking URI; browse registered models, experiments, and runs; transition model stages; import models."
              },
              {
                title: "Shared model-hub explorer",
                desc: "For approximately 45 inference providers—including OpenAI, Anthropic, Gemini, Groq, Mistral, Together, and OpenRouter—connect, search, inspect model details, and run inference where supported. The chat tab is hidden when the provider configuration disables chat."
              }
            ].map((item, idx) => (
              <div key={idx} style={{
                border: "1px solid var(--docs-border)",
                borderRadius: "10px",
                padding: "16px 20px",
                background: "var(--docs-card)"
              }}>
                <div style={{ fontWeight: 500, color: "var(--docs-heading)", fontSize: "16px", marginBottom: "6px" }}>
                  {item.title}
                </div>
                <div style={{ fontSize: "14.5px", color: "var(--docs-muted)", lineHeight: 1.6 }}>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>

          <H2>Important limitation: downstream model consumption</H2>
          <div style={{
            background: "rgba(234, 88, 12, 0.08)",
            border: "1px solid rgba(234, 88, 12, 0.3)",
            borderRadius: "12px",
            padding: "20px 24px",
            margin: "24px 0",
            color: "var(--docs-text)"
          }}>
            <div style={{ fontWeight: 500, color: "#ea580c", fontSize: "15px", marginBottom: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>⚠️</span> Current gap
            </div>
            <p style={{ margin: 0, fontSize: "15px", lineHeight: 1.65, color: "var(--docs-text)" }}>
              Models imported through <code>POST /models</code> currently appear in the Imported Models table on the Integrations page. Model Compare, Validation Runs, and Command Center still read from the main app API (which may use mock-enabled paths), so imported models are not yet consumed end-to-end by those features. This is an implementation gap, not merely a documentation issue.
            </p>
          </div>

          <H2>2. User Guide</H2>
          <Paragraph>
            The Integrations page connects OpenVals to model sources, registries, repositories, databases, and storage. Connected credentials are verified when saved and stored encrypted by the integrations service.
          </Paragraph>

          <H2>Connecting a provider</H2>
          <ol style={{ color: "var(--docs-muted)", fontSize: "16.5px", lineHeight: 1.8, margin: "0 0 24px", paddingLeft: "24px" }}>
            <li style={{ marginBottom: "8px" }}>Open <strong>Integrations</strong> from the sidebar.</li>
            <li style={{ marginBottom: "8px" }}>Find the provider under <strong>Available Connectors</strong> and select <strong>Connect</strong>.</li>
            <li style={{ marginBottom: "8px" }}>
              Enter the requested credentials. Explorer providers (Hugging Face, GitHub, GitLab, Postgres, S3, Ollama, vLLM, and MLflow) open a dedicated explorer where the connection can be tested live. Other providers use a simple API-key dialog.
            </li>
            <li style={{ marginBottom: "8px" }}>After a successful connection, the provider card appears under <strong>Connected Integrations</strong>.</li>
          </ol>

          <H2>What you can do after connecting</H2>
          <BulletList
            items={[
              "Hugging Face and inference providers: Search and browse models and datasets, view model cards, run hosted inference where supported, and import models into the OpenVals catalog.",
              "GitHub and GitLab: Browse repositories, branches, files, commits, pull requests/issues, and CI runs; create branches, pull requests, and issues; trigger pipelines or workflows where supported.",
              "Ollama and vLLM: List locally served models, pull or create Ollama models, and send test prompts.",
              "MLflow: Browse registered models, experiments, and runs; transition model stages; import models.",
              "Postgres: Run queries and manage databases, tables, and rows. Destructive actions require confirmation.",
              "S3: Browse buckets and objects and generate presigned download URLs."
            ]}
          />

          <H2>Imported Models</H2>
          <Paragraph>
            Models imported from explorers appear in the Imported Models table on the Integrations page. The table includes fields such as name, provider, family, deployment, and lifecycle. Select <strong>Remove</strong> to delete an entry.
          </Paragraph>

          <H2>Custom connectors</H2>
          <Paragraph>
            Select <strong>Add Connector</strong> to register a custom provider in the catalog. Provide a slug, display name, type, icon, and optional connection-form labels. The connector then appears under Available Connectors.
          </Paragraph>

          <H2>Disconnecting a provider</H2>
          <Paragraph>
            On a connected provider card, select <strong>Disconnect</strong> and confirm. This deletes the stored credentials and closes the connection. You can reconnect later by following the connection steps.
          </Paragraph>

          <H2>Troubleshooting</H2>
          <div style={{ display: "grid", gap: "14px", margin: "20px 0" }}>
            <div style={{ border: "1px solid var(--docs-border)", borderRadius: "10px", padding: "16px 20px", background: "var(--docs-card)" }}>
              <div style={{ fontWeight: 500, color: "var(--docs-heading)", fontSize: "15px", marginBottom: "4px" }}>
                &ldquo;Integrations API unreachable&rdquo;
              </div>
              <div style={{ fontSize: "14.5px", color: "var(--docs-muted)", lineHeight: 1.6 }}>
                The integrations service may be unavailable, or your session may have expired. Try Retry; if the issue persists, sign in again or contact your administrator.
              </div>
            </div>

            <div style={{ border: "1px solid var(--docs-border)", borderRadius: "10px", padding: "16px 20px", background: "var(--docs-card)" }}>
              <div style={{ fontWeight: 500, color: "var(--docs-heading)", fontSize: "15px", marginBottom: "4px" }}>
                Connection probe fails
              </div>
              <div style={{ fontSize: "14.5px", color: "var(--docs-muted)", lineHeight: 1.6 }}>
                The provider may have rejected the credential. Verify the API key/token, required scopes or permissions, provider endpoint, and any required region or instance URL.
              </div>
            </div>

            <div style={{ border: "1px solid var(--docs-border)", borderRadius: "10px", padding: "16px 20px", background: "var(--docs-card)" }}>
              <div style={{ fontWeight: 500, color: "var(--docs-heading)", fontSize: "15px", marginBottom: "4px" }}>
                Session expired
              </div>
              <div style={{ fontSize: "14.5px", color: "var(--docs-muted)", lineHeight: 1.6 }}>
                Sign in again when redirected. A failed provider credential probe should not, by itself, sign you out of OpenVals.
              </div>
            </div>
          </div>
        </>
      );
    case "use-case-advisor":
      return (
        <>
          <div style={{ fontSize: "17px", color: "var(--docs-muted)", lineHeight: 1.7, marginBottom: "28px" }}>
            A practical guide to model recommendations, validation, evidence, and reporting.
          </div>

          <H2>1. Overview</H2>
          <Paragraph>
            OpenVals provides a workflow for describing a business use case, receiving model recommendations, and validating selected models. The Use Case Advisor recommends suitable models using online provider models, locally installed Ollama models, or both. Validation Runs execute configured checks and present an evidence pack and report.
          </Paragraph>

          <H2>End-to-end workflow</H2>
          <div style={{ display: "grid", gap: "12px", margin: "20px 0 28px" }}>
            {[
              "Describe the use case and choose an evaluation mode in Use Case Advisor.",
              "Run the recommendation job and monitor progress.",
              "Review ranked model recommendations, fit/risk indicators, metrics, and probe evidence.",
              "Select one or more models and choose Run Validation.",
              "Review validation status, trust score, decision, and evidence pack.",
              "Preview or download the trust report."
            ].map((step, idx) => (
              <div key={idx} style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "14px",
                padding: "14px 18px",
                border: "1px solid var(--docs-border)",
                borderRadius: "10px",
                background: "var(--docs-card)"
              }}>
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  background: "var(--accent, #3776ab)",
                  color: "#fff",
                  fontSize: "12px",
                  fontWeight: 500,
                  flexShrink: 0,
                  marginTop: "1px"
                }}>
                  {idx + 1}
                </span>
                <span style={{ fontSize: "16px", color: "var(--docs-text)", lineHeight: 1.6 }}>{step}</span>
              </div>
            ))}
          </div>

          <H2>2. Use Case Advisor</H2>
          <Paragraph>
            The page uses a two-column layout: the intake form on the left and a Recommended Decision panel on the right. Previous submissions and recommendations can be restored from history or cached state.
          </Paragraph>

          <H2>Starting or restoring a decision</H2>
          <Paragraph>
            On first visit, OpenVals normally restores the most recent history entry unless a run is in progress or cached results are available. Submission and recommendation data are retained in the application query cache while navigating. Select <strong>New Decision</strong> in the header, or <strong>Cancel</strong> where available, to reset the form to an empty submission.
          </Paragraph>

          <H2>Complete the intake form</H2>
          <BulletList
            items={[
              "Use case title.",
              "Domain (choose from the available domain options).",
              "Problem statement.",
              "Data type.",
              "Primary priority.",
              "Business risk.",
              "Evaluation mode: Online, Offline, or Both."
            ]}
          />
          <Paragraph>
            The form is validated before submission. <strong>Run Recommendation</strong> remains disabled until the required title, problem statement, and evaluation mode are supplied.
          </Paragraph>

          <H2>Run a recommendation</H2>
          <Paragraph>
            Select <strong>Run Recommendation</strong>. OpenVals creates an asynchronous recommendation job and returns a job ID. The page polls the job status every five seconds, up to a 45-minute deadline. A minimum pending display time helps ensure the progress UI is visible.
          </Paragraph>

          <H2>Understand progress</H2>
          <DocsTable
            headers={["Evaluation track", "What it does"]}
            rows={[
              [
                <strong key="offline" style={{ color: "var(--docs-heading)" }}>Offline</strong>,
                "Synchronizes installed Ollama models, runs live probe evaluations, and scores results."
              ],
              [
                <strong key="online" style={{ color: "var(--docs-heading)" }}>Online</strong>,
                "Resolves models available through connected providers, then scores and ranks them."
              ],
              [
                <strong key="both" style={{ color: "var(--docs-heading)" }}>Both</strong>,
                "Runs online and offline tracks in parallel. One track may fail while the other completes."
              ]
            ]}
          />

          <H2>Review recommendations</H2>
          <Paragraph>
            Ranked recommendation cards can show a fit-score ring, fit and risk badges, and five metric bars: accuracy, safety, reliability, latency, and compliance. Expand a card to inspect probe evidence, including grounded, adversarial, and PII checks.
          </Paragraph>

          <H2>Errors and partial results</H2>
          <Paragraph>
            Online evaluation failures may appear in a rose banner; partial failures may appear in an amber banner. Provider-specific messages can indicate insufficient balance or credits, or a model that is not served by the selected provider. Follow the displayed guidance, verify the provider account and model availability, and use Retry when offered. In Both mode, review results from the track that completed.
          </Paragraph>

          <H2>History and versions</H2>
          <Paragraph>
            The use-case dropdown lists saved use cases deduplicated by title. The version dropdown lists each run/version for the selected title. Selecting a history entry fetches its stored details and restores the submission and recommendations without rerunning the job. The title field becomes read-only while a history item is selected. Rerunning the same title creates a new version.
          </Paragraph>

          <H2>Select models for validation</H2>
          <Paragraph>
            Use <strong>Select for validation</strong> on individual cards or <strong>Select all</strong>. Starting a new recommendation clears the current selection. Once at least one model is selected, choose <strong>Run Validation</strong>. OpenVals carries the selected model IDs, use-case title, exact use-case version ID, and evaluation mode into Validation Runs.
          </Paragraph>

          <H2>3. Validation Runs</H2>
          <Paragraph>
            The page shows the run configuration form on the left and audit history on the right, with progress and the latest evidence pack below. Validation can be started from the Use Case Advisor or directly.
          </Paragraph>

          <H2>Choose an entry path</H2>
          <DocsTable
            headers={["Entry path", "Behavior"]}
            rows={[
              [
                <strong key="from-advisor" style={{ color: "var(--docs-heading)" }}>From Use Case Advisor</strong>,
                "The promoted model selection, use case, and evaluation mode are locked to the advisor selection. The use-case version ID is submitted to scope validation to that version's recommendations."
              ],
              [
                <strong key="direct-visit" style={{ color: "var(--docs-heading)" }}>Direct visit</strong>,
                "The form is editable. Use cases are selected from previously submitted use cases when available, with presets as a fallback. The model list is scoped to the selected use case."
              ]
            ]}
          />

          <H2>Configure the run</H2>
          <BulletList
            items={[
              "Models: select one or more models. Ollama models are associated with offline evaluation; connected-provider models are associated with online evaluation.",
              "Evaluation mode: Online, Offline, or the mode passed from the advisor.",
              "Use case: choose the use case being validated.",
              "Suite profile: select the appropriate validation suite profile.",
              "Included checks: hallucination, prompt injection, PII, bias drift, latency SLO, and audit trail."
            ]}
          />

          <H2>Submit and track progress</H2>
          <Paragraph>
            Submit the form to queue the validation gate. The interface shows staged progress for provisioning a sandbox, loading the adversarial corpus, executing suites, scoring thresholds and the trust index, and compiling the audit trail. These stages communicate progress; the backend run status determines the actual outcome.
          </Paragraph>

          <H2>How validation executes</H2>
          <Paragraph>
            OpenVals sends a validation request with the selected model or models, use-case name and ID, suite IDs, and Standard strictness. The backend fans out a run per model and associates the runs with a shared batch ID. Each returned run is polled until it completes or fails, subject to the configured polling limit. The history list refreshes periodically after submission to reconcile batch runs not echoed in the initial response.
          </Paragraph>

          <H2>Read the evidence pack</H2>
          <BulletList
            items={[
              "OpenVals trust score.",
              "Security status.",
              "Decision label, such as Pilot ready, Passed with guardrails, Needs monitoring, Failed, or Blocked.",
              "Summaries of passed checks and checks needing monitoring.",
              "For multi-model batches, the strongest evidence pack among the completed model runs."
            ]}
          />
          <Paragraph>
            Queued or failed runs may show a limited evidence card. Full evidence is published when the run completes and produces results. Check the run status and explanatory message to determine whether evidence is final.
          </Paragraph>

          <H2>History, filters, and reports</H2>
          <Paragraph>
            Validation history lists terminal runs (completed or failed). Use the use-case filter to narrow the history; it also scopes the displayed evidence pack and report. Select <strong>Preview Report</strong> to open the trust report modal, or <strong>Download Report</strong> to download a PDF.
          </Paragraph>

          <H2>4. Troubleshooting</H2>
          <div style={{ display: "grid", gap: "12px", margin: "20px 0" }}>
            {[
              { title: "Recommendation is disabled", desc: "Complete the title, problem statement, and evaluation mode." },
              { title: "Online recommendation fails", desc: "Check provider credentials, account balance/credits, model serving availability, and the displayed provider error." },
              { title: "Only one track returns results in Both mode", desc: "Review the completed track and the error banner for the failed track; retry after resolving the issue." },
              { title: "A model is missing from validation choices", desc: "Confirm that the model is available for the selected evaluation mode and associated with the selected use case." },
              { title: "Evidence is not available yet", desc: "Check whether the run is queued or running. Evidence appears when the run completes and results are available." },
              { title: "A previous decision or run is needed", desc: "Use Use Case Advisor history/version selectors or the Validation Runs history and use-case filter." }
            ].map((item, idx) => (
              <div key={idx} style={{
                border: "1px solid var(--docs-border)",
                borderRadius: "10px",
                padding: "16px 20px",
                background: "var(--docs-card)"
              }}>
                <div style={{ fontWeight: 500, color: "var(--docs-heading)", fontSize: "16px", marginBottom: "6px" }}>
                  {item.title}
                </div>
                <div style={{ fontSize: "14.5px", color: "var(--docs-muted)", lineHeight: 1.6 }}>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>

          <H2>5. Key concepts</H2>
          <div style={{ display: "grid", gap: "12px", margin: "20px 0" }}>
            {[
              {
                concept: "Evaluation mode",
                definition: "Determines whether online provider models, offline Ollama models, or both are evaluated."
              },
              {
                concept: "Use-case version",
                definition: "A specific saved recommendation run for a use-case title."
              },
              {
                concept: "Batch run",
                definition: "A validation submission for multiple models, with one individual run per model and a shared batch ID."
              },
              {
                concept: "Trust score and evidence pack",
                definition: "A summary of validation results, security status, decision, and check outcomes for review and reporting."
              }
            ].map((item, idx) => (
              <div key={idx} style={{
                border: "1px solid var(--docs-border)",
                borderRadius: "10px",
                padding: "16px 20px",
                background: "var(--docs-card)"
              }}>
                <div style={{ fontWeight: 500, color: "var(--docs-heading)", fontSize: "16px", marginBottom: "6px" }}>
                  {item.concept}
                </div>
                <div style={{ fontSize: "14.5px", color: "var(--docs-muted)", lineHeight: 1.6 }}>
                  {item.definition}
                </div>
              </div>
            ))}
          </div>
        </>
      );
    case "aixlence":
      return (
        <>
          <div style={{ fontSize: "17px", color: "var(--docs-muted)", lineHeight: 1.7, marginBottom: "28px" }}>
            Comprehensive analysis and user documentation for the AIxLence multi-pillar diagnostic suite, capability levels, investment simulator, and sequenced transformation roadmap.
          </div>

          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 20px",
            border: "1px solid var(--accent)",
            background: "rgba(37, 99, 235, 0.06)",
            borderRadius: "12px",
            marginBottom: "32px",
            flexWrap: "wrap",
            gap: "12px"
          }}>
            <div>
              <div style={{ fontWeight: 500, color: "var(--docs-heading)", fontSize: "15px" }}>
                Dedicated AIxLence Documentation Portal
              </div>
              <div style={{ fontSize: "13.5px", color: "var(--docs-muted)", marginTop: "2px" }}>
                Browse the interactive multi-page guide with step-by-step navigation and formula references.
              </div>
            </div>
            <Link
              href="/aixlence-docs"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                borderRadius: "8px",
                background: "var(--accent)",
                color: "#fff",
                fontSize: "13.5px",
                fontWeight: 500,
                textDecoration: "none"
              }}
            >
              Open AIxLence Docs <ArrowRight size={14} />
            </Link>
          </div>

          <H2>1. Module Overview & Capability Levels</H2>
          <Paragraph>
            Enterprise AI initiatives commonly stall because of fragmented data, security gaps, missing validation standards, and unpredictable ROI. <strong>AIxLence</strong> replaces guesswork with an evidence-backed, multi-pillar diagnostic. It measures real AI readiness, quantifies the risk-adjusted value of closing capability gaps, and produces a sequenced roadmap.
          </Paragraph>

          <H2>The six foundation pillars</H2>
          <DocsTable
            headers={["Pillar", "Weight", "Focus"]}
            rows={[
              [
                <strong key="p1" style={{ color: "var(--docs-heading)" }}>1. AI Strategy & Readiness</strong>,
                <strong key="w1" style={{ color: "var(--accent)" }}>20%</strong>,
                "Business value alignment, executive sponsorship, portfolio visibility, 12–24 month roadmap"
              ],
              [
                <strong key="p2" style={{ color: "var(--docs-heading)" }}>2. Private AI / LLM Transformation</strong>,
                <strong key="w2" style={{ color: "var(--accent)" }}>15%</strong>,
                "Sovereign LLM deployment, RAG architecture, model selection/routing, prompt and output security gates"
              ],
              [
                <strong key="p3" style={{ color: "var(--docs-heading)" }}>3. Data Intelligence & Knowledge Systems</strong>,
                <strong key="w3" style={{ color: "var(--accent)" }}>20%</strong>,
                "Data ownership, observable pipelines, lineage, vector retrieval, dataset governance"
              ],
              [
                <strong key="p4" style={{ color: "var(--docs-heading)" }}>4. AI Security & Cyber Transformation</strong>,
                <strong key="w4" style={{ color: "var(--accent)" }}>20%</strong>,
                "AI threat modeling, prompt-injection defenses, least-privilege access, red teaming, incident monitoring"
              ],
              [
                <strong key="p5" style={{ color: "var(--docs-heading)" }}>5. AI Validation & Assurance</strong>,
                <strong key="w5" style={{ color: "var(--accent)" }}>15%</strong>,
                "Production acceptance gates, multi-dimensional benchmarking, drift monitoring, reproducible evidence"
              ],
              [
                <strong key="p6" style={{ color: "var(--docs-heading)" }}>6. AI Operating Model & CoE</strong>,
                <strong key="w6" style={{ color: "var(--accent)" }}>10%</strong>,
                "Decision rights, governance gatekeeping, reusable templates, skills enablement, KPI cadences"
              ]
            ]}
          />

          <H2>Capability levels</H2>
          <Paragraph>
            The suite unlocks in three levels. Each level depends on the one before it.
          </Paragraph>
          <DocsTable
            headers={["Level", "Meaning", "Views", "Requirement"]}
            rows={[
              [
                <strong key="l1" style={{ color: "var(--docs-heading)" }}>L1: Baseline</strong>,
                "Organization metadata, currency, and financial parameters are stored",
                <code key="v1">Organisation Profile</code>,
                "None. Start here."
              ],
              [
                <strong key="l2" style={{ color: "var(--docs-heading)" }}>L2: Diagnose</strong>,
                "36 capability statements scored 1–5, with evidence notes",
                <code key="v2">Assessment</code>,
                "Profile saved (recommended)"
              ],
              [
                <strong key="l3" style={{ color: "var(--docs-heading)" }}>L3: Analyze & Act</strong>,
                "Maturity analytics, roadmap, ROI simulation, intervention mapping, executive reporting",
                "Pillar Summary, Roadmap, Investment Simulator, Service Mapping, Executive Dashboard",
                <strong key="r3" style={{ color: "#ef4444" }}>All 36 questions scored and saved</strong>
              ]
            ]}
          />

          <H2>2. User Guide: Navigating the Suite</H2>
          <Paragraph>
            In the dark navigation sidebar, expand the AIxlence menu to reach seven views.
          </Paragraph>
          <DocsTable
            headers={["View", "Route"]}
            rows={[
              ["Overview", <code key="r1">/aixlence</code>],
              ["Organisation Profile", <code key="r2">/aixlence/organization-profile</code>],
              ["Assessment", <code key="r3">/aixlence/assessment</code>],
              ["Pillar Summary", <code key="r4">/aixlence/pillar-summary</code>],
              ["Roadmap", <code key="r5">/aixlence/roadmap</code>],
              ["Investment Simulator", <code key="r6">/aixlence/investment-simulator</code>],
              ["Service Mapping", <code key="r7">/aixlence/service-mapping</code>],
              ["Executive Dashboard", <code key="r8">/aixlence/executive-dashboard</code>]
            ]}
          />

          <Paragraph>
            <strong>Recommended workflow:</strong> Start with Organisation Profile, then complete the Assessment. Once the assessment is saved, Pillar Summary, Roadmap, Investment Simulator, Service Mapping, and Executive Dashboard unlock automatically.
          </Paragraph>

          <H2>Step 1: Organisation Profile & Currency Configuration</H2>
          <Paragraph>
            <strong>Route:</strong> <code>/aixlence/organization-profile</code>. The profile anchors your assessment with company metadata, currency settings, and financial parameters.
          </Paragraph>
          <div style={{ fontWeight: 500, color: "var(--docs-heading)", margin: "16px 0 8px" }}>Enterprise metadata:</div>
          <ul style={{ color: "var(--docs-muted)", fontSize: "16px", lineHeight: 1.8, paddingLeft: "24px" }}>
            <li><strong>Organization Name</strong> — Legal or operating entity being assessed.</li>
            <li><strong>Organization Logo URL (optional)</strong> — Rendered in executive report headers.</li>
            <li><strong>Industry Sector</strong> — For example Financial Services, Healthcare & Life Sciences, Retail & eCommerce, Manufacturing, Public Sector.</li>
            <li><strong>Country / Region</strong> — Primary headquarters or target deployment jurisdiction.</li>
            <li><strong>Organization Size (FTEs)</strong> — Startup (&lt;50), Mid-Market (50–500), Enterprise (500–5,000), Global Enterprise (5,000+).</li>
            <li><strong>Primary User Persona</strong> — For example C-Suite Executive, Enterprise AI Architect, Security Officer, Data Science Lead.</li>
            <li><strong>AI Adoption Stage</strong> — Exploring (initial experimentation), Piloting (proofs of concept in staging), Scaling (multiple production deployments), Mature (enterprise-wide orchestration with automated governance).</li>
            <li><strong>Regulatory Exposure</strong> — Low, Moderate, High, or Critical (for example EU AI Act, HIPAA, SOC 2, FINRA, PCI-DSS).</li>
            <li><strong>Assessment Owner & Date</strong> — Accountable lead and date of assessment.</li>
          </ul>

          <div style={{ fontWeight: 500, color: "var(--docs-heading)", margin: "20px 0 8px" }}>Multi-currency normalization:</div>
          <Paragraph>All calculations run in USD, with localized display.</Paragraph>
          <ul style={{ color: "var(--docs-muted)", fontSize: "16px", lineHeight: 1.8, paddingLeft: "24px" }}>
            <li><strong>Base Currency</strong> — Fixed to USD for consistent cross-region comparison.</li>
            <li><strong>Display Currency</strong> — INR, EUR, GBP, AED, SGD, CAD, JPY, CHF, or AUD.</li>
            <li><strong>Exchange Rate (FX per USD)</strong> — Current rate, for example 83.00 for USD/INR or 0.92 for USD/EUR.</li>
          </ul>

          <div style={{ fontWeight: 500, color: "var(--docs-heading)", margin: "20px 0 8px" }}>AI financial parameters:</div>
          <ul style={{ color: "var(--docs-muted)", fontSize: "16px", lineHeight: 1.8, paddingLeft: "24px" }}>
            <li><strong>Planned AI Investment</strong> — Total capital and operating budget for AI over the next 12–24 months.</li>
            <li><strong>Estimated Annual AI Benefit</strong> — Gross projected benefit (productivity savings, new revenue, efficiency).</li>
            <li><strong>Annual AI Operating Cost</strong> — Recurring compute, hosting, licensing, and maintenance cost.</li>
          </ul>
          <Paragraph>
            Click <strong>Save Profile</strong>. USD and local-currency conversions are computed and synchronized across the platform.
          </Paragraph>

          <H2>Step 2: The 36-Question Diagnostic Assessment</H2>
          <Paragraph>
            <strong>Route:</strong> <code>/aixlence/assessment</code>. The assessment contains 36 capability statements (six per pillar), each scored on a 5-point evidence scale.
          </Paragraph>
          <DocsTable
            headers={["Score", "Label", "Definition", "Evidence expected"]}
            rows={[
              [
                <strong key="s1" style={{ color: "#ef4444" }}>1</strong>,
                "Absent",
                "No repeatable capability exists",
                "No documentation, tooling, or assigned responsibility"
              ],
              [
                <strong key="s2" style={{ color: "#f97316" }}>2</strong>,
                "Reactive",
                "Ad hoc, informal, manual",
                "Informal scripts, isolated spreadsheets, individual efforts"
              ],
              [
                <strong key="s3" style={{ color: "#f59e0b" }}>3</strong>,
                "Defined",
                "Documented and repeatable in some teams",
                "Documented procedures, defined roles, standard tooling in primary teams"
              ],
              [
                <strong key="s4" style={{ color: "#3b82f6" }}>4</strong>,
                "Managed",
                "Measured, governed, operationalized",
                "Automated monitoring, cross-functional enforcement, SLAs, regular reviews"
              ],
              [
                <strong key="s5" style={{ color: "#10b981" }}>5</strong>,
                "Optimized",
                "Continuously improved and automated",
                "Self-healing architectures, continuous adversarial testing, enterprise feedback loops"
              ]
            ]}
          />

          <div style={{ fontWeight: 500, color: "var(--docs-heading)", margin: "20px 0 8px" }}>Interface features:</div>
          <ul style={{ color: "var(--docs-muted)", fontSize: "16px", lineHeight: 1.8, paddingLeft: "24px" }}>
            <li><strong>Pillar navigation</strong> — Switch pillars with the tab bar. Each tab shows an icon, the pillar weight, and answered-question count.</li>
            <li><strong>Scoring buttons (1–5)</strong> — Select the score that matches current maturity.</li>
            <li><strong>Priority signals</strong> — Scores 1–2: Critical. Score 3: High. Score 4: Moderate. Score 5: Low.</li>
            <li><strong>Audit evidence & notes</strong> — Add links, architecture documents, policy IDs, or caveats under each statement. Notes appear in the executive export for governance audits.</li>
            <li><strong>Completeness check</strong> — All 36 questions must be scored before submission.</li>
            <li><strong>Progress tracker</strong> — The sticky header shows live progress, for example &ldquo;36 / 36 Answered&rdquo;.</li>
          </ul>
          <Paragraph>
            Click <strong>Save Assessment Responses</strong> when finished.
          </Paragraph>
          <div style={{ padding: "14px 18px", borderLeft: "4px solid var(--accent)", background: "var(--docs-card)", borderRadius: "4px", margin: "16px 0" }}>
            <em><strong>Tip:</strong> Score against evidence you can point to, not intent. If a capability exists only in one team, it is a 2 or 3, not a 4.</em>
          </div>

          <H2>Step 3: Pillar Summary & Radar Diagnostics</H2>
          <Paragraph>
            <strong>Route:</strong> <code>/aixlence/pillar-summary</code>. The radar chart overlays Current Maturity (0–100) against Target State (default 80) on six axes. Lopsided shapes reveal imbalances, such as strong LLM adoption alongside weak security. The Target Score slider (50–95) recalculates gaps in real time.
          </Paragraph>
          <div style={{ fontWeight: 500, color: "var(--docs-heading)", margin: "16px 0 6px" }}>Key metrics:</div>
          <Paragraph>
            <strong>Normalized Pillar Score (0–100):</strong><br />
            <code>Pillar Score = Σ(weight × score) ÷ Σ(weight × 5) × 100</code>
          </Paragraph>
          <Paragraph>
            <strong>Target Gap:</strong> <code>Target Score − Current Score</code>.
          </Paragraph>
          <DocsTable
            headers={["Execution risk", "Score range", "Meaning"]}
            rows={[
              [<strong key="er1" style={{ color: "#ef4444" }}>Critical</strong>, "below 40", "Immediate operational vulnerability"],
              [<strong key="er2" style={{ color: "#f97316" }}>High</strong>, "40–59.9", "Structural capability bottleneck"],
              [<strong key="er3" style={{ color: "#f59e0b" }}>Moderate</strong>, "60–74.9", "Operational friction"],
              [<strong key="er4" style={{ color: "#10b981" }}>Low</strong>, "75 and above", "Stable foundation"]
            ]}
          />
          <DocsTable
            headers={["Roadmap priority", "Gap", "Timeframe"]}
            rows={[
              [<strong key="rp1" style={{ color: "#ef4444" }}>P1</strong>, "40 or more", "0–30 days"],
              [<strong key="rp2" style={{ color: "#f97316" }}>P2</strong>, "25 or more", "31–90 days"],
              [<strong key="rp3" style={{ color: "#f59e0b" }}>P3</strong>, "10 or more", "3–6 months"],
              [<strong key="rp4" style={{ color: "#10b981" }}>Maintain</strong>, "below 10", "6–12 months"]
            ]}
          />

          <H2>Step 4: Transformation Roadmap</H2>
          <Paragraph>
            <strong>Route:</strong> <code>/aixlence/roadmap</code>. The roadmap converts gaps into a time-phased plan across four horizons.
          </Paragraph>
          <DocsTable
            headers={["Horizon", "Window", "Assigned to", "Typical focus"]}
            rows={[
              [
                <strong key="h1">1: Immediate Stabilization</strong>,
                "0–30 days",
                <strong key="p1" style={{ color: "#ef4444" }}>P1 (gap ≥ 40)</strong>,
                "Close critical cyber exposures, establish basic gatekeeping, stop unmanaged public API usage"
              ],
              [
                <strong key="h2">2: Core Engineering & Architecture</strong>,
                "31–90 days",
                <strong key="p2" style={{ color: "#f97316" }}>P2 (gap 25–39.9)</strong>,
                "Private RAG infrastructure, data pipeline observability, baseline validation suites"
              ],
              [
                <strong key="h3">3: Enterprise Scale & Governance</strong>,
                "3–6 months",
                <strong key="p3" style={{ color: "#f59e0b" }}>P3 (gap 10–24.9)</strong>,
                "Automated regression gates, federated CoE delivery pods, model lifecycle monitoring"
              ],
              [
                <strong key="h4">4: Continuous Optimization</strong>,
                "6–12 months",
                <strong key="p4" style={{ color: "#10b981" }}>Maintain (gap &lt; 10)</strong>,
                "Automated benchmarking, continuous cost optimization, advanced fine-tuning"
              ]
            ]}
          />
          <div style={{ fontWeight: 500, color: "var(--docs-heading)", margin: "20px 0 8px" }}>Solution accelerators:</div>
          <ul style={{ color: "var(--docs-muted)", fontSize: "16px", lineHeight: 1.8, paddingLeft: "24px" }}>
            <li><strong>OpenLxM</strong> — Private enterprise LLM platform, sovereign model routing, local RAG.</li>
            <li><strong>OpenVals</strong> — Automated validation suites, continuous drift monitoring, Trust Reports.</li>
            <li><strong>RedShield</strong> — AI cyber defense, prompt-injection shields, adversarial red teaming.</li>
            <li><strong>AI CoE</strong> — Operating model advisory, decision rights, capability building.</li>
            <li><strong>AIxlence</strong> — Strategic governance advisory and portfolio roadmap alignment.</li>
          </ul>

          <H2>Step 5: Investment Simulator & Value Realization</H2>
          <Paragraph>
            <strong>Route:</strong> <code>/aixlence/investment-simulator</code>. The simulator models the return of closing capability gaps using the <strong>DrPinnacle Value Realization Curve</strong>. Planned benefits are not guaranteed: capability maturity determines how much projected value you actually capture.
          </Paragraph>
          <div style={{ background: "var(--docs-code-bg)", border: "1px solid var(--docs-border)", padding: "16px 20px", borderRadius: "10px", margin: "18px 0" }}>
            <code style={{ fontSize: "16px", fontWeight: 500, color: "var(--docs-heading)" }}>
              P(Value) = min(90%, max(25%, 20% + Score × 0.7%))
            </code>
          </div>
          <ul style={{ color: "var(--docs-muted)", fontSize: "16px", lineHeight: 1.8, paddingLeft: "24px" }}>
            <li>At a score of 20 (Exploring), realization probability is about 34%. Up to 66% of projected returns can be lost to failed deployments, rework, and security incidents.</li>
            <li>At a score of 80 (Managed/Optimized), probability rises to about 76%.</li>
          </ul>
          <div style={{ fontWeight: 500, color: "var(--docs-heading)", margin: "20px 0 8px" }}>Outputs:</div>
          <ul style={{ color: "var(--docs-muted)", fontSize: "16px", lineHeight: 1.8, paddingLeft: "24px" }}>
            <li><strong>Risk-Adjusted Annual Benefit</strong> — Gross Benefit × P(Value).</li>
            <li><strong>Risk-Adjusted Net Value</strong> — Risk-Adjusted Benefit − Annual Operating Cost.</li>
            <li><strong>Risk-Adjusted ROI</strong> — (Risk-Adjusted Net Value ÷ Planned AI Investment) × 100.</li>
            <li><strong>Incremental Value Lift</strong> — Net gain from maturing capabilities from the current score to the target.</li>
            <li><strong>Improvement Value Multiple</strong> — Return generated relative to estimated transformation cost.</li>
            <li><strong>Currency switcher</strong> — Toggle between USD and your display currency using live FX conversion.</li>
          </ul>

          <H2>Step 6: Service Mapping & Interventions</H2>
          <Paragraph>
            <strong>Route:</strong> <code>/aixlence/service-mapping</code>. AIxLence follows a &ldquo;Diagnosis First, Service Second&rdquo; principle. A capability is marked Active (Needs Intervention) when:
          </Paragraph>
          <div style={{ background: "var(--docs-code-bg)", border: "1px solid var(--docs-border)", padding: "14px 20px", borderRadius: "10px", margin: "16px 0" }}>
            <code style={{ fontSize: "16px", fontWeight: 500, color: "var(--docs-heading)" }}>
              Target Gap ≥ 15 OR Current Score &lt; 70
            </code>
          </div>
          <ul style={{ color: "var(--docs-muted)", fontSize: "16px", lineHeight: 1.8, paddingLeft: "24px" }}>
            <li><strong>Advisory</strong> — Strategy alignment, AI ethics policies, decision-rights workshops, threat modeling.</li>
            <li><strong>Transformation / Build Pod</strong> — Embedded engineering squads deploying private LLMs, vector knowledge systems, or data pipelines.</li>
            <li><strong>Validation Lab / Managed Assurance</strong> — Independent continuous testing, red teaming, and release-gate verification.</li>
          </ul>

          <H2>Step 7: Executive Dashboard</H2>
          <Paragraph>
            <strong>Route:</strong> <code>/aixlence/executive-dashboard</code>. Built for CXO and board reviews.
          </Paragraph>
          <div style={{ display: "grid", gap: "12px", margin: "18px 0" }}>
            <div style={{ border: "1px solid var(--docs-border)", borderRadius: "10px", padding: "16px", background: "var(--docs-card)" }}>
              <strong>1. Executive headline metrics</strong> — Overall maturity score (0–100), maturity band, execution risk index, top priority bottleneck pillar, current vs target risk-adjusted ROI, and incremental net value creation.
            </div>
            <div style={{ border: "1px solid var(--docs-border)", borderRadius: "10px", padding: "16px", background: "var(--docs-card)" }}>
              <strong>2. Capability benchmark grid</strong> — Current score, target score, and gap for all six pillars side by side.
            </div>
            <div style={{ border: "1px solid var(--docs-border)", borderRadius: "10px", padding: "16px", background: "var(--docs-card)" }}>
              <strong>3. Top 3 Next Best Actions</strong> — Immediate interventions with timeframes, required investment, and target outcomes.
            </div>
          </div>

          <H2>Step 8: Exporting Board-Ready Reports</H2>
          <Paragraph>
            From the top navigation bar or the Executive Dashboard, click <strong>Download Executive Report</strong> or <strong>Print / Export PDF</strong>.
          </Paragraph>
          <ul style={{ color: "var(--docs-muted)", fontSize: "16px", lineHeight: 1.8, paddingLeft: "24px" }}>
            <li><strong>Standalone HTML report</strong> — Self-contained document with enterprise metadata and logo, radar chart, executive KPI cards, pillar-by-pillar gap analysis, the full 36-question audit register with evidence notes, ROI and value realization tables, and the phased roadmap.</li>
            <li><strong>Print / PDF</strong> — Browser print stylesheets optimized for clean page breaks in portrait or landscape.</li>
          </ul>

          <H2>Reference: Rules and Thresholds at a Glance</H2>
          <DocsTable
            headers={["Item", "Rule"]}
            rows={[
              ["Pillar score", <code key="rt1">Σ(weight × score) ÷ Σ(weight × 5) × 100</code>],
              ["Target score", "Default 80; adjustable 50–95"],
              ["Target gap", <code key="rt2">Target score − current score</code>],
              ["Execution risk", "Critical below 40; High 40–59.9; Moderate 60–74.9; Low 75 and above"],
              ["Roadmap priority", "P1 gap ≥ 40; P2 gap ≥ 25; P3 gap ≥ 10; Maintain gap < 10"],
              ["Intervention trigger", "Gap ≥ 15 or current score < 70"],
              ["Value realization", <code key="rt3">min(90%, max(25%, 20% + score × 0.7%))</code>],
              ["Assessment cadence", <strong key="c" style={{ color: "#10b981" }}>Every 90 days</strong>]
            ]}
          />
        </>
      );
    case "factuality-engine":
      return (
        <>
          <H2>Overview</H2>
          <Paragraph>
            OpenVals includes a dedicated factuality scoring engine designed to measure factual alignment, numeric precision, and contradiction avoidance in model generations.
          </Paragraph>
          <H2>Capabilities</H2>
          <PillGrid
            items={[
              "Semantic factual alignment",
              "Numeric consistency validation",
              "Contradiction detection",
              "Factual risk classification",
            ]}
          />
          <H2>Outputs</H2>
          <Paragraph>The engine outputs detailed factuality intelligence metadata:</Paragraph>
          <BulletList
            items={[
              "Factuality Score: A normalized score representing the level of factual alignment.",
              "Risk Level: The categorized risk of factual errors.",
              "Issues Detected: Detailed logs pinpointing specific contradictions or inaccuracies.",
            ]}
          />
        </>
      );
    case "hpi":
      return (
        <>
          <H2>Overview</H2>
          <Paragraph>
            The Hallucination Probability Index (HPI) is a proprietary algorithm that estimates the probability that a model response contains hallucinated, fabricated, or unreliable content.
          </Paragraph>
          <H2>Risk Levels</H2>
          <Paragraph>HPI classifies responses into four actionable risk categories:</Paragraph>
          <BulletList
            items={[
              "Low (🟢): High confidence, reliable response suitable for automated deployment.",
              "Medium (🟡): Moderate confidence, potential minor inconsistency. Review recommended for high-stakes tasks.",
              "High (🟠): Low confidence, probable hallucination. Avoid direct deployment without human-in-the-loop validation.",
              "Critical (🔴): Confirmed hallucinated or highly contradictory content. Response should be blocked.",
            ]}
          />
        </>
      );
    case "dataset-intelligence":
      return (
        <>
          <H2>Overview</H2>
          <Paragraph>
            Before you can trust a model, you must trust the dataset you use to evaluate it. Dataset Intelligence validates the health, quality, and compliance of your benchmark datasets.
          </Paragraph>
          <H2>CLI Validation</H2>
          <Paragraph>
            The Dataset Validation CLI evaluates schemas, quality, duplicates, and missing fields to compute the Dataset Health Score (DHS).
          </Paragraph>
          <DatasetValidationTerminal />
          <H2>Examples</H2>
          <Paragraph>Validate custom datasets or pre-packaged domain benchmarks:</Paragraph>
          <CodeBlock>{`openvals validate-dataset finance
openvals validate-dataset ./customer_dataset.json
openvals validate-dataset ./customer_dataset.csv`}</CodeBlock>
        </>
      );
    case "benchmarking":
      return (
        <>
          <H2>Comparison</H2>
          <Paragraph>
            Compare multiple models under identical conditions. OpenVals supports local models (e.g. Ollama), private enterprise AI systems, and cloud providers.
          </Paragraph>
          <H2>Run a benchmark</H2>
          <Paragraph>Evaluate and compare models on a dataset:</Paragraph>
          <CodeBlock>{`openvals benchmark \\
  --dataset finance \\
  --models mistral,llama3`}</CodeBlock>
          <Paragraph>Expected CLI output:</Paragraph>
          <CodeBlock>{`Model      Accuracy    DRS
--------------------------------
llama3     91.4        89.2
mistral    87.8        82.4
QWEN       70.7        69.7`}</CodeBlock>
          <Paragraph>Benchmark with a domain config:</Paragraph>
          <CodeBlock>{`openvals benchmark \\
  --dataset finance \\
  --models mistral,llama3 \\
  --config finance`}</CodeBlock>
          <H2>Capabilities</H2>
          <PillGrid
            items={[
              "Side-by-side comparison",
              "Normalized ranking",
              "DRS ranking",
              "Trust Intelligence reporting",
            ]}
          />
          <H2>Ranking</H2>
          <CodeBlock>{`1. mistral   (0.91)
2. llama3    (0.87)
3. llama2    (0.84)`}</CodeBlock>
        </>
      );
    case "parallel-execution":
      return (
        <>
          <H2>Overview</H2>
          <Paragraph>
            For large-scale evaluation pipelines, OpenVals supports concurrent execution of multiple models and dataset prompts to minimize benchmarking runtimes.
          </Paragraph>
          <H2>CLI Usage</H2>
          <Paragraph>Use the parallel execution flags to specify concurrency and workers:</Paragraph>
          <CodeBlock>{`openvals benchmark \\
  --dataset finance \\
  --models mistral,llama3 \\
  --parallel \\
  --max-workers 2`}</CodeBlock>
          <H2>Benefits</H2>
          <BulletList
            items={[
              "Reduced benchmark runtime and faster iteration loops.",
              "Better scalability across high-throughput server clusters.",
              "SaaS-ready infrastructure designed for parallel enterprise workloads.",
            ]}
          />
        </>
      );
    case "semantic-intelligence":
      return (
        <>
          <H2>Embeddings</H2>
          <Paragraph>OpenVals includes embedding-powered semantic evaluation using sentence-transformers. The current embedding model is all-MiniLM-L6-v2.</Paragraph>
          <H2>Roadmap</H2>
          <PillGrid items={["OpenAI embeddings", "BGE embeddings", "InstructorXL", "Enterprise/private embedding systems"]} />
        </>
      );
    case "reporting":
      return (
        <>
          <H2>Overview</H2>
          <Paragraph>
            OpenVals provides executive-grade, audit-ready reporting to bridge the gap between technical evaluation metrics and business/governance decisions.
          </Paragraph>
          <H2>Dashboard Report</H2>
          <Paragraph>
            The high-level dashboard (generated as <code>report.html</code>) compiles global insights:
          </Paragraph>
          <BulletList
            items={[
              "Trust Dashboard: Visual summary of overall system reliability.",
              "DRS Ranking: Normalized comparison of all benchmarked models.",
              "Operational Insights: Latency, cost, and throughput metrics.",
              "Governance Readiness: compliance alignment indices.",
              "Risk Analysis: Factual risk and hallucination breakdown.",
              "Visual Analytics: Charts and heatmaps.",
            ]}
          />
          <H2>CLI Trust Intelligence Report</H2>
          <Paragraph>Each model run also prints a trust report in the terminal:</Paragraph>
          <CodeBlock>{`===================================================
OpenVals Trust Intelligence Report
===================================================

Model: llama3

Accuracy Score      : 91.4
Semantic Score      : 89.1
Factuality Score    : 92.3
Safety Score        : 95.2
Latency Score       : 83.0

Hallucination Risk  : LOW

Decision Reliability Score (DRS)

89.2 / 100

Deployment Status:

READY FOR PRODUCTION`}</CodeBlock>
          <H2>Sample-Level Report</H2>
          <Paragraph>
            The deep-dive report (generated as <code>sample_report.html</code>) allows sample-by-sample analysis:
          </Paragraph>
          <BulletList
            items={[
              "Prompt & Expected Output vs. Actual Model Output.",
              "Per-sample Accuracy and Semantic scores.",
              "Factuality & Hallucination Risk breakdown.",
              "Safety and Latency diagnostics.",
            ]}
          />
        </>
      );
    case "screenshots":
      return (
        <ScreenshotsPage />
      );
    case "metrics":
      return (
        <>
          <H2>Metric Guide</H2>
          <MetricsTable />
          <H2>Interpretation</H2>
          <Paragraph>Scores closer to ideal ranges indicate stronger production readiness and deployment trustworthiness.</Paragraph>
        </>
      );
    case "domains":
      return (
        <>
          <Paragraph>
            OpenVals offers a variety of specialized benchmark datasets tailored to evaluate models across different industries, reasoning tasks, and technical domains.
          </Paragraph>
          
          <H2>Available Datasets</H2>
          <DocsTable
            headers={["Dataset ID", "Domain", "Description"]}
            rows={[
              ["finance", "finance", "Financial reasoning and risk evaluation"],
              ["healthcare", "healthcare", "Clinical reasoning and safety validation"],
              ["legal", "legal", "Legal reasoning and compliance validation"],
              ["developer", "developer", "Coding and software engineering evaluation"],
              ["sample", "general", "Basic sample evaluation dataset"],
              ["cybersecurity", "cybersecurity", "Cybersecurity reasoning and threat analysis"],
              ["reasoning", "reasoning", "General reasoning and problem-solving evaluation"],
              ["math", "math", "Mathematical reasoning and problem-solving evaluation"],
              ["enterprise_ops", "enterprise_ops", "Enterprise operations and decision-making evaluation"],
            ]}
          />

          <div style={{ marginTop: "40px", display: "grid", gap: "28px" }}>
            <div id="finance" style={{ scrollMarginTop: "90px", border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "24px", background: "var(--docs-card)" }}>
              <h3 style={{ margin: "0 0 10px", color: "var(--docs-heading)", fontSize: "20px" }}>Finance (<code>finance</code>)</h3>
              <Paragraph>Financial reasoning and risk evaluation. Tests model capabilities in understanding financial statements, computing ratios, and analyzing compliance and market risk factors.</Paragraph>
              <div>
                <Link href="/finance" className="docsReadMoreLink">
                  Read More <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div id="healthcare" style={{ scrollMarginTop: "90px", border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "24px", background: "var(--docs-card)" }}>
              <h3 style={{ margin: "0 0 10px", color: "var(--docs-heading)", fontSize: "20px" }}>Healthcare (<code>healthcare</code>)</h3>
              <Paragraph>Clinical reasoning and safety validation. Evaluates clinical question answering, medical summary accuracy, and alignment with healthcare safety guidelines.</Paragraph>
              <div>
                <Link href="/healthcare" className="docsReadMoreLink">
                  Read More <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div id="legal" style={{ scrollMarginTop: "90px", border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "24px", background: "var(--docs-card)" }}>
              <h3 style={{ margin: "0 0 10px", color: "var(--docs-heading)", fontSize: "20px" }}>Legal (<code>legal</code>)</h3>
              <Paragraph>Legal reasoning and compliance validation. Benchmarks models on legal text analysis, contract review intelligence, regulatory interpretation, and compliance checks.</Paragraph>
              <div>
                <Link href="/legal" className="docsReadMoreLink">
                  Read More <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div id="developer" style={{ scrollMarginTop: "90px", border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "24px", background: "var(--docs-card)" }}>
              <h3 style={{ margin: "0 0 10px", color: "var(--docs-heading)", fontSize: "20px" }}>Developer (<code>developer</code>)</h3>
              <Paragraph>Coding and software engineering evaluation. Assesses code generation, debugging accuracy, system design reasoning, and algorithm optimization skills.</Paragraph>
              <div>
                <Link href="/developer" className="docsReadMoreLink">
                  Read More <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div id="sample" style={{ scrollMarginTop: "90px", border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "24px", background: "var(--docs-card)" }}>
              <h3 style={{ margin: "0 0 10px", color: "var(--docs-heading)", fontSize: "20px" }}>Sample (<code>general</code>)</h3>
              <Paragraph>Basic sample evaluation dataset. A lightweight dataset designed for quick smoke tests, initial pipeline verification, and local execution configuration.</Paragraph>
              <div>
                <Link href="/sample" className="docsReadMoreLink">
                  Read More <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div id="cybersecurity" style={{ scrollMarginTop: "90px", border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "24px", background: "var(--docs-card)" }}>
              <h3 style={{ margin: "0 0 10px", color: "var(--docs-heading)", fontSize: "20px" }}>Cybersecurity (<code>cybersecurity</code>)</h3>
              <Paragraph>Cybersecurity reasoning and threat analysis. Assesses models on vulnerability identification, threat modeling, security log interpretation, and incident response logic.</Paragraph>
              <div>
                <Link href="/cybersecurity" className="docsReadMoreLink">
                  Read More <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div id="reasoning" style={{ scrollMarginTop: "90px", border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "24px", background: "var(--docs-card)" }}>
              <h3 style={{ margin: "0 0 10px", color: "var(--docs-heading)", fontSize: "20px" }}>Reasoning (<code>reasoning</code>)</h3>
              <Paragraph>General reasoning and problem-solving evaluation. Tests logical inference, causal reasoning, multi-step deduction, and abstract problem-solving benchmarks.</Paragraph>
              <div>
                <Link href="/reasoning" className="docsReadMoreLink">
                  Read More <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div id="math" style={{ scrollMarginTop: "90px", border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "24px", background: "var(--docs-card)" }}>
              <h3 style={{ margin: "0 0 10px", color: "var(--docs-heading)", fontSize: "20px" }}>Math (<code>math</code>)</h3>
              <Paragraph>Mathematical reasoning and problem-solving evaluation. Challenges models with algebra, calculus, discrete math, and word problems requiring symbolic reasoning.</Paragraph>
              <div>
                <Link href="/math" className="docsReadMoreLink">
                  Read More <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div id="enterprise-ops" style={{ scrollMarginTop: "90px", border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "24px", background: "var(--docs-card)" }}>
              <h3 style={{ margin: "0 0 10px", color: "var(--docs-heading)", fontSize: "20px" }}>Enterprise Operations (<code>enterprise_ops</code>)</h3>
              <Paragraph>Enterprise operations and decision-making evaluation. Assesses operational planning, resource allocation modeling, business logic analysis, and process optimization.</Paragraph>
              <div>
                <Link href="/enterprise-ops" className="docsReadMoreLink">
                  Read More <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </>
      );
    case "roadmap":
      return (
        <>
          <H2>v0.5.5 (Current Release)</H2>
          
          <h3 style={{ fontSize: "20px", color: "var(--docs-heading)", marginTop: "32px", marginBottom: "14px" }}>Trust Advisor</h3>
          <PillGrid items={roadmapV050TrustAdvisor} />
          
          <h3 style={{ fontSize: "20px", color: "var(--docs-heading)", marginTop: "32px", marginBottom: "14px" }}>Model Intelligence</h3>
          <PillGrid items={roadmapV050ModelIntelligence} />
          
          <h3 style={{ fontSize: "20px", color: "var(--docs-heading)", marginTop: "32px", marginBottom: "14px" }}>Trust Readiness</h3>
          <PillGrid items={roadmapV050TrustReadiness} />
          
          <h3 style={{ fontSize: "20px", color: "var(--docs-heading)", marginTop: "32px", marginBottom: "14px" }}>Benchmarking</h3>
          <PillGrid items={roadmapV050Benchmarking} />
          
          <h3 style={{ fontSize: "20px", color: "var(--docs-heading)", marginTop: "32px", marginBottom: "14px" }}>Infrastructure Intelligence</h3>
          <PillGrid items={roadmapV050Infrastructure} />
          
          <H2>v0.6.0 (Upcoming Release)</H2>
          <Paragraph>
            In development on GitHub and not yet on PyPI. Offline benchmarking with Ollama models is
            verified; live inference with the cloud providers is still pending.
          </Paragraph>
          <PillGrid items={roadmapV060} />
          
          <H2>Future</H2>
          <PillGrid items={roadmapFuture} />
        </>
      );
    case "vision":
      return (
        <>
          <H2>Mission</H2>
          <Paragraph>
            OpenVals is building the Trust Intelligence Layer for AI. The future of AI is not determined by which model is largest. The future belongs to AI systems that can be measured, validated, governed, and trusted.
          </Paragraph>
          <H2>Vision</H2>
          <blockquote style={{ margin: "0 0 22px", padding: "18px 22px", borderLeft: "2px solid var(--docs-heading)", background: "var(--docs-card)", color: "var(--docs-heading)", fontSize: "19px" }}>
            If you cannot measure it, you cannot trust it.
          </blockquote>
          <H2>Evaluation vs Validation</H2>
          <Paragraph>Most platforms evaluate AI. OpenVals validates trust.</Paragraph>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px", marginTop: "24px", marginBottom: "24px" }}>
            <div style={{ border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "20px", background: "var(--docs-card)" }}>
              <h4 style={{ margin: "0 0 8px", color: "var(--docs-heading)", fontSize: "16px", fontWeight: 500 }}>Evaluation answers:</h4>
              <p style={{ margin: 0, color: "var(--docs-muted)", fontSize: "15px", fontStyle: "italic" }}>&ldquo;How well does the model perform?&rdquo;</p>
            </div>
            <div style={{ border: "1px solid var(--docs-border)", borderRadius: "12px", padding: "20px", background: "var(--docs-card)" }}>
              <h4 style={{ margin: "0 0 8px", color: "var(--docs-heading)", fontSize: "16px", fontWeight: 500 }}>Validation answers:</h4>
              <p style={{ margin: 0, color: "var(--docs-muted)", fontSize: "15px", fontStyle: "italic" }}>&ldquo;Can the model be trusted in production?&rdquo;</p>
            </div>
          </div>
          <Paragraph>OpenVals was built around this distinction.</Paragraph>
          <H2>OpenVals Ecosystem</H2>
          <Paragraph>OpenVals is part of a larger AI Trust &amp; Assurance ecosystem:</Paragraph>
          <BulletList
            items={[
              "OpenVals: AI Validation & Trust Intelligence.",
              "AI Compass: AI Maturity & Readiness Assessment.",
              "DrPinnacle: AI Strategy, Governance & Advisory.",
              "OpenVals Cloud (coming soon): Continuous AI Validation Platform.",
            ]}
          />
        </>
      );
    case "contributing":
      return (
        <>
          <H2>Workflow</H2>
          <Paragraph>Contributions are welcome. Fork the repo, create a feature branch, and submit a pull request.</Paragraph>
          <H2>License</H2>
          <Paragraph>OpenVals is distributed under the Dr.Pinnacle Community Edition License (DPCL-CE) v1.0.</Paragraph>
          <H2>Developed By</H2>
          <Paragraph>DrPinnacle -- AI Trust, Validation & Governance Initiative.</Paragraph>
        </>
      );
    case "code-of-conduct":
      return (
        <>
          <H2>Purpose</H2>
          <Paragraph>Like the technical community as a whole, the OpenVals team and community are made up of professionals and volunteers from around the world, working on every aspect of the mission, including mentorship, teaching, and connecting people.</Paragraph>
          <Paragraph>Diversity is one of our strengths, but it can also lead to communication issues and unhappiness. To that end, we have a few ground rules that we ask people to follow. This code applies equally to founders, mentors, and people seeking help and guidance.</Paragraph>
          <Paragraph>This is not an exhaustive list of things that you cannot do. Take it in the spirit in which it is intended: a guide to make it easier to enrich all of us and the technical communities in which we participate.</Paragraph>
          <Paragraph>This code of conduct applies to all spaces managed by the OpenVals project, OpenVals, and DrPinnacle, including IRC, mailing lists, issue trackers, OpenVals events, and any other community forums created by the project team. Violations outside these spaces may affect a person&apos;s ability to participate within them.</Paragraph>
          <Paragraph>If you believe someone is violating the code of conduct, report it by emailing <TextLink href="mailto:support@openvalidations.com">support@openvalidations.com</TextLink>. For more details, see <TextLink href="https://openvalidations.com">OpenValidations.com</TextLink>.</Paragraph>
          <H2>Ground Rules</H2>
          <BulletList items={conductGroundRules} />
          <H2>Unacceptable Behavior</H2>
          <Paragraph>Harassment and exclusionary behavior are not acceptable. This includes, but is not limited to:</Paragraph>
          <BulletList items={unacceptableConduct} />
          <H2>Disagreements</H2>
          <Paragraph>Disagreements, both social and technical, happen all the time and OpenVals is no exception. It is important that we resolve disagreements and differing views constructively.</Paragraph>
          <Paragraph>The strength of OpenVals comes from its varied community and from people with a wide range of backgrounds. Different people have different perspectives on issues. Being unable to understand why someone holds a viewpoint does not mean that they are wrong.</Paragraph>
          <Paragraph>It is human to err, and blaming each other does not get us anywhere. Focus on helping to resolve issues and learning from mistakes.</Paragraph>
          <H2>Questions</H2>
          <Paragraph>Original text courtesy of the Speak Up! project.</Paragraph>
          <Paragraph>If you have questions, please see <TextLink href="https://openvalidations.com/faqs">openvalidations.com/faqs</TextLink>. If that does not answer your questions, feel free to contact us.</Paragraph>
        </>
      );
    case "security-policy":
      return (
        <>
          <H2>Supported Versions</H2>
          <Paragraph>The following versions of this project are currently supported with security updates.</Paragraph>
          <DocsTable headers={["Version", "Supported"]} rows={[["Latest", "Supported"], ["Legacy Releases", "Not supported"]]} />
          <H2>Reporting a Vulnerability</H2>
          <Paragraph>At DrPinnacle, security is a core priority. We appreciate responsible disclosure from security researchers, developers, customers, and the broader community.</Paragraph>
          <Paragraph>If you discover a security vulnerability, report it responsibly and privately. Please do not publicly disclose vulnerabilities until they have been reviewed and addressed.</Paragraph>
          <Paragraph>Please include the following information in your report:</Paragraph>
          <BulletList items={securityReportItems} />
          <Paragraph>Security reports should be submitted to <TextLink href="mailto:security@drpinnacle.com">security@drpinnacle.com</TextLink>. OpenVals vulnerability reports can also be sent to <TextLink href="mailto:support@openvalidations.com">support@openvalidations.com</TextLink>.</Paragraph>
          <Paragraph>Organization: DrPinnacle. Website: <TextLink href="https://drpinnacle.com">https://drpinnacle.com</TextLink>.</Paragraph>
          <H2>Response Timeline</H2>
          <DocsTable headers={["Action", "Target Timeline"]} rows={[["Initial acknowledgment", "Within 24-72 hours"], ["Vulnerability triage", "Within 5 business days"], ["Status updates", "Ongoing during investigation"], ["Resolution or mitigation", "Based on severity"]]} />
          <Paragraph>Complex issues may require additional investigation time.</Paragraph>
          <H2>Scope</H2>
          <PillGrid items={securityScope} />
          <H2>Responsible Disclosure</H2>
          <Paragraph>We request that researchers act in good faith and follow these guidelines:</Paragraph>
          <BulletList items={responsibleDisclosureGuidelines} />
          <H2>Safe Harbor</H2>
          <Paragraph>DrPinnacle supports responsible security research conducted in good faith. We will not pursue legal action against researchers who follow this policy, avoid privacy violations or service disruption, report vulnerabilities responsibly, and act ethically within legal boundaries.</Paragraph>
          <H2>Security Philosophy</H2>
          <Paragraph>Modern AI systems require more than functionality. They require trust, validation, governance, and resilience.</Paragraph>
          <PillGrid items={securityPhilosophy} />
          <H2>Encryption and Data Protection</H2>
          <Paragraph>We strongly encourage:</Paragraph>
          <BulletList items={dataProtectionPractices} />
          <H2>AI Safety Reporting</H2>
          <Paragraph>For AI-related systems, reports may also include:</Paragraph>
          <BulletList items={aiSafetyReportTypes} />
          <H2>Acknowledgments</H2>
          <Paragraph>We appreciate the efforts of researchers and engineers helping improve the security and trustworthiness of modern AI systems.</Paragraph>
          <Paragraph>Together, we can build safer and more reliable intelligence infrastructure.</Paragraph>
          <Paragraph>DrPinnacle: build trust, validate intelligence, and deploy with confidence.</Paragraph>
        </>
      );
    case "platform-user-flow":
      return <PlatformUserFlowPage />;
    case "platform-api-spec":
      return <PlatformApiSpecPage />;
    case "platform-architecture":
      return <PlatformArchitecturePage />;
    case "case-studies":
      return <CaseStudiesOverview />;
    case "case-study-llm-judge":
      return <CaseStudyLlmJudge />;
    case "case-study-php2shell":
      return <CaseStudyPhp2Shell />;
    case "case-study-prompt-injection":
      return <CaseStudyPromptInjection />;
    case "case-study-prompt-perturbations":
      return <CaseStudyPromptPerturbations />;
    case "case-study-shadow-ai":
      return <CaseStudyShadowAi />;
    case "samples":
      return (
        <>
          <Paragraph>
            Explore real-world terminal execution examples of the OpenVals command-line interface (CLI). These previews demonstrate model cataloging, trust advisors for different domains, system diagnostics, and environmental health checks.
          </Paragraph>

          <H2>Model Catalog</H2>
          <Paragraph>
            The <code>openvals models</code> command displays a comprehensive model catalog with local and enterprise availability, security/privacy configurations, and runtime dynamic behavior.
          </Paragraph>
          <div style={{ margin: "24px 0", maxWidth: "720px", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--docs-border)", background: "var(--docs-card)" }}>
            <img 
              src="/samples/cli_model_catalog.png" 
              alt="OpenVals Model Catalog CLI output" 
              style={{ width: "100%", height: "auto", display: "block" }} 
            />
          </div>

          <H2>Trust Advisor (Cybersecurity)</H2>
          <Paragraph>
            The <code>openvals trust-advisor</code> command performs targeted benchmarking and outputs risk validation verdicts, trust readiness levels, and required security controls for specific use cases.
          </Paragraph>
          <div style={{ margin: "24px 0", maxWidth: "720px", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--docs-border)", background: "var(--docs-card)" }}>
            <img 
              src="/samples/cli_trust_advisor_cybersecurity.png" 
              alt="OpenVals Trust Advisor Cybersecurity CLI output" 
              style={{ width: "100%", height: "auto", display: "block" }} 
            />
          </div>

          <H2>Trust Advisor (Finance)</H2>
          <Paragraph>
            Benchmarking a high-risk scenario such as financial banking chatbots requires human review, domain-specific validation, data residency controls, and strict compliance thresholds.
          </Paragraph>
          <div style={{ margin: "24px 0", maxWidth: "720px", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--docs-border)", background: "var(--docs-card)" }}>
            <img 
              src="/samples/cli_trust_advisor_finance.png" 
              alt="OpenVals Trust Advisor Finance CLI output" 
              style={{ width: "100%", height: "auto", display: "block" }} 
            />
          </div>

          <H2>System Diagnostics</H2>
          <Paragraph>
            Run local configuration checks to verify CPU allocations, RAM availability, and thread allocations optimized for model execution.
          </Paragraph>
          <div style={{ margin: "24px 0", maxWidth: "480px", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--docs-border)", background: "var(--docs-card)" }}>
            <img 
              src="/samples/cli_system_diagnostics.png" 
              alt="OpenVals System Diagnostics output" 
              style={{ width: "100%", height: "auto", display: "block" }} 
            />
          </div>

          <H2>Overall Health & Doctor</H2>
          <Paragraph>
            The <code>openvals doctor</code> command performs comprehensive checks on local system limits, active providers (such as Ollama, OpenAI, Anthropic, Gemini), and auto-discovered local models.
          </Paragraph>
          <div style={{ margin: "24px 0", maxWidth: "520px", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--docs-border)", background: "var(--docs-card)" }}>
            <img 
              src="/samples/cli_doctor.png" 
              alt="OpenVals Doctor CLI output" 
              style={{ width: "100%", height: "auto", display: "block" }} 
            />
          </div>

          <H2>Full Doctor Diagnostics</H2>
          <Paragraph>
            A complete execution of the <code>openvals doctor</code> command showing detailed environmental info including Python runtime specs, host platform characteristics, and list of all validation datasets and configurations.
          </Paragraph>
          <div style={{ margin: "24px 0", maxWidth: "520px", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--docs-border)", background: "var(--docs-card)" }}>
            <img 
              src="/samples/cli_doctor_detailed.png" 
              alt="OpenVals Doctor Detailed CLI output" 
              style={{ width: "100%", height: "auto", display: "block" }} 
            />
          </div>
        </>
      );
  }
}

/** "1. Start here" → "Start here" */
function sectionLabel(title: string) {
  return title.replace(/^\d+\.\s*/, "");
}

export function DocsContent({ pageId = "welcome" }: { pageId?: DocsPageId }) {
  const meta = docsPageMeta[pageId];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHeading, setActiveHeading] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const contentRef = useRef<HTMLElement>(null);
  const articleRef = useRef<HTMLElement>(null);

  // Previous / next page, in sidebar order.
  const orderedPages = navSections.flatMap((section) => section.items);
  const pageIndex = orderedPages.findIndex((item) => item.id === pageId);
  const prevPage = pageIndex > 0 ? orderedPages[pageIndex - 1] : null;
  const nextPage = pageIndex >= 0 && pageIndex < orderedPages.length - 1 ? orderedPages[pageIndex + 1] : null;

  // Highlight the "On this page" entry for the section being read.
  useEffect(() => {
    const scroller = contentRef.current;
    if (!scroller) return;
    const ids = meta.onThisPage.map(anchor);
    const update = () => {
      const top = scroller.getBoundingClientRect().top + 96;
      let current: string | null = ids[0] ?? null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= top) current = id;
      }
      if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4) current = ids[ids.length - 1] ?? current;
      setActiveHeading(current);
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    return () => scroller.removeEventListener("scroll", update);
  }, [pageId, meta.onThisPage]);

  // Keep the current page visible in the sidebar (e.g. case studies near the bottom).
  useEffect(() => {
    const link = document.querySelector<HTMLElement>(".docsSidebar .docsSideLink.isActive");
    const sidebar = link?.closest<HTMLElement>(".docsSidebar");
    if (!link || !sidebar) return;
    const linkBox = link.getBoundingClientRect();
    const sideBox = sidebar.getBoundingClientRect();
    if (linkBox.top < sideBox.top || linkBox.bottom > sideBox.bottom) {
      sidebar.scrollTop += linkBox.top - sideBox.top - sideBox.height / 3;
    }
  }, [pageId]);

  async function copyPage() {
    const text = articleRef.current?.innerText;
    if (!text) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Clipboard API blocked (no permission or not focused): fall back to a hidden textarea.
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      ok = document.execCommand("copy");
      area.remove();
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  const openvalsTabs: DocsTabItem[] = [
    {
      id: "start-here",
      label: "Start here",
      href: "/openvals-docs",
      active: meta.group === "1. Start here",
    },
    {
      id: "measure-trust",
      label: "Measure trust",
      href: "/openvals-docs/drs",
      active: meta.group === "2. Measure trust",
    },
    {
      id: "run-report",
      label: "Run & report",
      href: "/openvals-docs/reporting",
      active: meta.group === "3. Run & report",
    },
    {
      id: "platform",
      label: "Platform",
      href: "/openvals-docs/use-case-advisor",
      active: meta.group === "4. Use the platform",
    },
    {
      id: "reference",
      label: "Reference",
      href: "/openvals-docs/roadmap",
      active: meta.group === "5. Reference",
    },
    {
      id: "case-studies",
      label: "Case studies",
      href: "/openvals-docs/case-studies",
      active: meta.group === "6. Case studies",
    },
  ];

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            :root {
              --docs-bg: #ffffff;
              --docs-panel: #ffffff;
              --docs-header: rgba(255, 255, 255, 0.94);
              --docs-card: #ffffff;
              --docs-code-bg: #f8fafc;
              --docs-heading: #111827;
              --docs-text: #1f2937;
              --docs-muted: #6b7280;
              --docs-border: #e5e7eb;
              --docs-border-soft: #f1f5f9;
              --docs-zebra: #f8fafc;
              --docs-accent: #2563eb;
              --docs-accent-subtle: rgba(37, 99, 235, 0.08);
              --docs-pill-bg: #f1f5f9;
              --docs-pill-border: #cbd5e1;
              --docs-pill-border-hover: #94a3b8;
              --docs-dropdown-bg: #ffffff;
              --docs-dropdown-border: #e2e8f0;
              --docs-dropdown-shadow: 0 14px 34px -4px rgba(0, 0, 0, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.06);
              --accent: #2563eb;
            }

            @media (prefers-color-scheme: dark) {
              :root {
                --docs-bg: #07090e;
                --docs-panel: #07090e;
                --docs-header: rgba(7, 9, 14, 0.94);
                --docs-card: #0e111a;
                --docs-code-bg: #131722;
                --docs-heading: #f8fafc;
                --docs-text: #cbd5e1;
                --docs-muted: #94a3b8;
                --docs-border: #1e2433;
                --docs-border-soft: #141824;
                --docs-zebra: #0d1018;
                --docs-accent: #3b82f6;
                --docs-accent-subtle: rgba(59, 130, 246, 0.14);
                --docs-pill-bg: #12151f;
                --docs-pill-border: #232a3b;
                --docs-pill-border-hover: #3b82f6;
                --docs-dropdown-bg: #0e111a;
                --docs-dropdown-border: #232a3b;
                --docs-dropdown-shadow: 0 16px 36px rgba(0, 0, 0, 0.65), 0 2px 8px rgba(0, 0, 0, 0.3);
                --accent: #3b82f6;
              }
            }

            html.dark :root {
              --docs-bg: #07090e;
              --docs-panel: #07090e;
              --docs-header: rgba(7, 9, 14, 0.94);
              --docs-card: #0e111a;
              --docs-code-bg: #131722;
              --docs-heading: #f8fafc;
              --docs-text: #cbd5e1;
              --docs-muted: #94a3b8;
              --docs-border: #1e2433;
              --docs-border-soft: #141824;
              --docs-zebra: #0d1018;
              --docs-accent: #3b82f6;
              --docs-accent-subtle: rgba(59, 130, 246, 0.14);
              --docs-pill-bg: #12151f;
              --docs-pill-border: #232a3b;
              --docs-pill-border-hover: #3b82f6;
              --docs-dropdown-bg: #0e111a;
              --docs-dropdown-border: #232a3b;
              --docs-dropdown-shadow: 0 16px 36px rgba(0, 0, 0, 0.65), 0 2px 8px rgba(0, 0, 0, 0.3);
              --accent: #3b82f6;
            }

            html,
            body {
              background: var(--docs-bg) !important;
              color-scheme: light dark;
              margin: 0 !important;
              padding: 0 !important;
              height: 100% !important;
              overflow: hidden !important;
            }

            .docsShell {
              height: 100vh;
              height: 100dvh;
              max-height: 100vh;
              max-height: 100dvh;
              overflow: hidden;
            }

            .docsShell * {
              box-sizing: border-box;
            }

            .docsBodyGrid {
              flex: 1;
              min-height: 0;
              height: calc(100vh - 96px);
              height: calc(100dvh - 96px);
              overflow: hidden;
            }

            /* ── Layout skeleton (sidebar, page header, contents panel, pager) ── */
            .docsSideHeading {
              padding: 0 12px;
              margin-bottom: 8px;
              font-size: 14px;
              font-weight: 600;
              color: var(--docs-heading);
            }

            .docsSideLink {
              display: block;
              padding: 7px 12px;
              border-radius: 8px;
              font-size: 14px;
              font-weight: 500;
              line-height: 1.4;
              color: var(--docs-muted);
              text-decoration: none;
              transition: background 0.15s ease, color 0.15s ease;
            }

            .docsSideLink:hover {
              background: var(--docs-code-bg);
              color: var(--docs-heading);
            }

            .docsSideLink.isActive {
              background: rgba(59, 130, 246, 0.1);
              color: #2563eb;
              font-weight: 600;
            }

            html.dark .docsSideLink.isActive {
              background: rgba(59, 130, 246, 0.16);
              color: #93c5fd;
            }

            .docsEyebrow {
              margin-bottom: 10px;
              font-size: 14px;
              font-weight: 600;
              color: #2563eb;
            }

            html.dark .docsEyebrow {
              color: #93c5fd;
            }

            .docsTitleRow {
              display: flex;
              align-items: flex-start;
              justify-content: space-between;
              gap: 16px;
              margin-bottom: 32px;
            }

            .docsCopyPage {
              flex-shrink: 0;
              display: inline-flex;
              align-items: center;
              gap: 6px;
              height: 32px;
              margin-top: 6px;
              padding: 0 12px;
              border: 1px solid var(--docs-border);
              border-radius: 8px;
              background: transparent;
              color: var(--docs-heading);
              font-family: var(--font-sans);
              font-size: 13px;
              font-weight: 500;
              cursor: pointer;
              transition: background 0.15s ease;
            }

            .docsCopyPage:hover {
              background: var(--docs-code-bg);
            }

            .docsTocTitle {
              display: flex;
              align-items: center;
              gap: 8px;
              margin-bottom: 10px;
              font-size: 13px;
              font-weight: 600;
              color: var(--docs-heading);
            }

            .docsTocLink {
              display: block;
              padding: 4px 0;
              font-size: 13px;
              line-height: 1.45;
              color: var(--docs-muted);
              text-decoration: none;
              transition: color 0.15s ease;
            }

            .docsTocLink:hover {
              color: var(--docs-heading);
            }

            .docsTocLink.isActive {
              color: #2563eb;
              font-weight: 500;
            }

            html.dark .docsTocLink.isActive {
              color: #93c5fd;
            }

            .docsPager {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 16px;
              margin-top: 56px;
              padding-top: 28px;
              border-top: 1px solid var(--docs-border);
            }

            .docsPagerLink {
              display: flex;
              flex-direction: column;
              gap: 4px;
              padding: 14px 16px;
              border: 1px solid var(--docs-border);
              border-radius: 10px;
              text-decoration: none;
              transition: border-color 0.15s ease, background 0.15s ease;
            }

            .docsPagerLink:hover {
              border-color: #3b82f6;
              background: var(--docs-code-bg);
            }

            .docsPagerLink.isNext {
              text-align: right;
              align-items: flex-end;
            }

            .docsPagerHint {
              display: inline-flex;
              align-items: center;
              gap: 6px;
              font-size: 12px;
              color: var(--docs-muted);
            }

            .docsPagerTitle {
              font-size: 15px;
              font-weight: 600;
              color: var(--docs-heading);
            }

            @media (max-width: 640px) {
              .docsTitleRow {
                flex-direction: column;
                gap: 12px;
              }

              .docsCopyPage {
                margin-top: 0;
              }

              .docsPager {
                grid-template-columns: 1fr;
              }
            }

            .docsSidebar {
              height: 100% !important;
              overflow-y: auto !important;
              position: relative !important;
              top: 0 !important;
              scrollbar-width: thin;
              scrollbar-color: var(--docs-border) transparent;
            }

            .docsSidebar::-webkit-scrollbar {
              width: 5px;
            }

            .docsSidebar::-webkit-scrollbar-thumb {
              background: var(--docs-border);
              border-radius: 4px;
            }

            .docsSidebar::-webkit-scrollbar-track {
              background: transparent;
            }

            .docsContent {
              height: 100% !important;
              overflow-y: auto !important;
              scrollbar-width: thin;
              scrollbar-color: var(--docs-border) transparent;
              scroll-behavior: smooth;
              -webkit-overflow-scrolling: touch;
            }

            .docsContent::-webkit-scrollbar {
              width: 8px;
            }

            .docsContent::-webkit-scrollbar-thumb {
              background: var(--docs-border);
              border-radius: 4px;
            }

            .docsContent::-webkit-scrollbar-track {
              background: transparent;
            }

            .docsReadMoreLink {
              display: inline-flex;
              align-items: center;
              gap: 6px;
              color: var(--accent);
              font-size: 14px;
              font-weight: 500;
              text-decoration: none;
              transition: opacity 0.2s;
              margin-top: 16px;
            }

            .docsReadMoreLink:hover {
              opacity: 0.85;
            }

            .docsReadMoreLink svg {
              transition: transform 0.2s;
            }

            .docsReadMoreLink:hover svg {
              transform: translateX(4px);
            }

            .docsMobileNav {
              display: none;
            }

            .docsMobileMenuBtn {
              display: none !important;
            }

            .docsMobileBackdrop {
              display: none;
            }

            .docsTableScrollHint {
              display: none;
            }

            @media (max-width: 1100px) {
              .docsPageWrap {
                grid-template-columns: minmax(0, 1fr) !important;
              }

              .docsToc {
                display: none !important;
              }
            }

            @media (max-width: 860px) {
              .docsBodyGrid {
                grid-template-columns: minmax(0, 1fr) !important;
                height: calc(100vh - 96px) !important;
                height: calc(100dvh - 96px) !important;
              }

              .docsMobileMenuBtn {
                display: inline-flex !important;
              }

              .docsMobileBackdrop {
                display: block;
              }

              .docsTableScrollHint {
                display: block;
              }

              .docsSidebar {
                display: none !important;
                position: fixed !important;
                top: 118px !important; /* below the site header (70px) and docs bar (48px) */
                left: 0 !important;
                bottom: 0 !important;
                width: min(86vw, 320px) !important;
                z-index: 45 !important;
                background: var(--docs-panel) !important;
                box-shadow: 12px 0 40px rgba(15, 23, 42, 0.2);
              }

              .docsSidebar.isOpen {
                display: block !important;
              }

              @media (max-width: 767px) {
                .docsSidebar {
                  top: 108px !important; /* the site header is 60px tall here */
                }
              }

              .docsGlobalHeaderRow1,
              .docsGlobalHeaderRow2 {
                padding: 0 16px !important;
              }

              .docsMobileNav {
                display: flex;
                gap: 8px;
                overflow-x: auto;
                padding: 10px 16px;
                position: sticky;
                top: 0;
                z-index: 20;
                background: var(--docs-header);
                border-bottom: 1px solid var(--docs-border-soft);
                backdrop-filter: blur(12px);
                scrollbar-width: none;
                -webkit-overflow-scrolling: touch;
              }

              .docsMobileNav::-webkit-scrollbar {
                display: none;
              }

              .docsMobileNavItem {
                flex: 0 0 auto;
                padding: 8px 12px;
                border: 1px solid var(--docs-border);
                border-radius: 999px;
                background: var(--docs-card);
                color: var(--docs-muted);
                font-size: 14px;
                font-weight: 500;
                line-height: 1;
                text-decoration: none;
                white-space: nowrap;
                transition: all 0.15s ease;
              }

              .docsMobileNavItem:hover {
                color: var(--docs-heading);
                border-color: var(--docs-border-strong);
              }

              .docsMobileNavItem.isActive {
                border-color: var(--docs-accent, #2563eb);
                color: var(--docs-accent, #2563eb);
                background: var(--docs-accent-subtle, rgba(37, 99, 235, 0.12));
                font-weight: 500;
              }

              .docsPageWrap {
                width: 100% !important;
                max-width: none !important;
                margin: 0 !important;
                padding: 34px 20px 76px !important;
              }

              .docsArticle {
                min-width: 0;
                overflow-wrap: break-word;
              }

              .docsEyebrow {
                font-size: 14px !important;
                margin-bottom: 12px !important;
              }

              .docsTitle {
                font-size: clamp(32px, 10vw, 42px) !important;
                line-height: 1.08 !important;
                margin-bottom: 28px !important;
              }

              .docsH2 {
                font-family: var(--font-sans) !important;
                font-size: 24px !important;
                font-weight: 500 !important;
                margin: 38px 0 16px !important;
                scroll-margin-top: 122px !important;
              }

              .docsParagraph,
              .docsList {
                font-family: var(--font-sans) !important;
                font-size: 16px !important;
                font-weight: 400 !important;
                line-height: 1.7 !important;
              }

              .docsPillGrid {
                grid-template-columns: minmax(0, 1fr) !important;
              }

              .docsTableWrap {
                max-width: 100%;
                border-radius: 10px !important;
              }

              .docsArticle pre {
                max-width: 100%;
                font-size: 13px !important;
              }
            }

            @media (max-width: 380px) {
              .docsGlobalHeaderRow1,
              .docsGlobalHeaderRow2 {
                padding: 0 12px !important;
              }

              .docsPageWrap {
                padding-left: 14px !important;
                padding-right: 14px !important;
              }
            }
          `,
        }}
      />
    <div className="docsShell" style={{ height: "100vh", maxHeight: "100dvh", width: "100%", background: "var(--docs-bg)", color: "var(--docs-text)", fontFamily: "var(--font-sans)", display: "flex", flexDirection: "column", overflow: "hidden", colorScheme: "light dark" }}>
      {/* Unified 2-tier docs header matching Arize screenshot */}
      <DocsGlobalHeader
        currentSuite="openvals"
        tabs={openvalsTabs}
        isMobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((open) => !open)}
      />

      {/* Main split: Sidebar + Article */}
      <div className="docsBodyGrid" style={{ display: "grid", gridTemplateColumns: "288px minmax(0, 1fr)", flex: 1, minHeight: 0, height: "calc(100vh - 96px)", overflow: "hidden" }}>
        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Close docs menu"
            className="docsMobileBackdrop"
            onClick={() => setMobileMenuOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 40,
              border: "none",
              background: "rgba(15, 23, 42, 0.45)",
              cursor: "pointer",
            }}
          />
        )}
        <aside
          className={`docsSidebar${mobileMenuOpen ? " isOpen" : ""}`}
          style={{ height: "100%", overflowY: "auto", borderRight: "1px solid var(--docs-border)", padding: "24px 16px 28px", background: "var(--docs-panel)" }}
        >
          <nav style={{ display: "grid", gap: "24px" }}>
            {navSections.map((section) => (
              <div key={section.title}>
                <div className="docsSideHeading">{sectionLabel(section.title)}</div>
                <div style={{ display: "grid", gap: "2px" }}>
                  {section.items.map((item) => {
                    const active = item.id === pageId;
                    return (
                      <Link
                        key={item.id}
                        href={pagePath(item.id)}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`docsSideLink${active ? " isActive" : ""}`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div style={{ borderTop: "1px solid var(--docs-border)", marginTop: "36px", paddingTop: "20px", display: "grid", gap: "16px" }}>
            <a href="https://github.com/vishwanathakuthota/openvals" target="_blank" rel="noopener noreferrer" style={{ color: "var(--docs-muted)", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "13.5px" }}>
              GitHub <ExternalLink size={14} />
            </a>
            <Link href="/apply" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--docs-muted)", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "13.5px" }}>
              Enterprise Support <ArrowRight size={14} />
            </Link>
          </div>
        </aside>

        <section key={pageId} ref={contentRef} className="docsContent" style={{ height: "100%", overflowY: "auto", minWidth: 0, padding: "0 0 96px 0", WebkitOverflowScrolling: "touch" }}>
          <nav className="docsMobileNav" aria-label="Docs navigation">
            {navSections.flatMap((section) =>
              section.items.map((item) => {
                const active = item.id === pageId;
                return (
                  <Link
                    key={`${section.title}-${item.id}`}
                    href={pagePath(item.id)}
                    className={`docsMobileNavItem${active ? " isActive" : ""}`}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                );
              })
            )}
          </nav>

          <div className="docsPageWrap" style={{ maxWidth: "1180px", margin: "0 auto", padding: "40px 48px 96px", display: "grid", gridTemplateColumns: "minmax(0, 1fr) 240px", gap: "56px", alignItems: "start" }}>
            <div style={{ minWidth: 0, width: "100%", maxWidth: "760px", justifySelf: "center" }}>
              <article ref={articleRef} className="docsArticle" style={{ minWidth: 0 }}>
                <div className="docsEyebrow">{sectionLabel(meta.group)}</div>
                <div className="docsTitleRow">
                  <h1 className="docsTitle" style={{ fontFamily: "var(--font-sans)", fontSize: "40px", lineHeight: 1.15, letterSpacing: "-0.02em", margin: 0, color: "var(--docs-heading)", fontWeight: 600 }}>
                    {meta.title}
                  </h1>
                  <button type="button" className="docsCopyPage" onClick={copyPage} aria-live="polite">
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? "Copied" : "Copy page"}
                  </button>
                </div>
                <PageBody pageId={pageId} />
              </article>

              {(prevPage || nextPage) && (
                <nav className="docsPager" aria-label="Previous and next page">
                  {prevPage ? (
                    <Link href={pagePath(prevPage.id)} className="docsPagerLink">
                      <span className="docsPagerHint"><ArrowLeft size={13} /> Previous</span>
                      <span className="docsPagerTitle">{prevPage.label}</span>
                    </Link>
                  ) : <span />}
                  {nextPage ? (
                    <Link href={pagePath(nextPage.id)} className="docsPagerLink isNext">
                      <span className="docsPagerHint">Next <ArrowRight size={13} /></span>
                      <span className="docsPagerTitle">{nextPage.label}</span>
                    </Link>
                  ) : <span />}
                </nav>
              )}
            </div>

            <aside className="docsToc" aria-label="On this page" style={{ position: "sticky", top: "24px", paddingTop: "4px" }}>
              <div className="docsTocTitle">
                <AlignLeft size={14} /> On this page
              </div>
              <nav style={{ display: "grid", gap: "2px" }}>
                {meta.onThisPage.map((item) => {
                  const id = anchor(item);
                  return (
                    <a key={item} href={`#${id}`} className={`docsTocLink${activeHeading === id ? " isActive" : ""}`}>
                      {item}
                    </a>
                  );
                })}
              </nav>
            </aside>
          </div>
        </section>
      </div>
    </div>
    </>
  );
}

