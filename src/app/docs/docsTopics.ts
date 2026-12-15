/** What the docs hub lists: every guide, by topic */

export type Guide = {
  id: string;
  title: string;
  /** Not shown on the hub, but searched */
  description: string;
  href: string;
};

export type Topic = {
  id: string;
  name: string;
  guides: Guide[];
};

const guide = (id: string, title: string, description: string, href?: string): Guide => ({
  id,
  title,
  description,
  href: href ?? (id === "welcome" ? "/openvals-docs" : `/openvals-docs/${id}`),
});

export const TOPICS: Topic[] = [
  {
    id: "start",
    name: "Start here",
    guides: [
      guide("welcome", "OpenVals Docs", "Guides and reference for evaluating, comparing and trusting AI models with OpenVals"),
      guide("quickstart", "CLI Quickstart", "Same recommended journey: readiness through TRI + DRS trust verdict"),
      guide("installation", "CLI & Installation", "Tools for agents and humans to install openvals and inspect local environments"),
      guide("why-openvals", "Why OpenVals", "Understanding LLM drift, hallucination risk, and how systematic evaluations protect deployments"),
      guide("dataset-intelligence", "Dataset Intelligence", "CLI and API for schema validation, semantic diversity, and dataset balance auditing"),
      guide("samples", "CLI Samples & Doctor", "Terminal commands, doctor diagnostics, health inspections, and trust advisor outputs"),
    ],
  },
  {
    id: "trust",
    name: "Trust engines",
    guides: [
      guide("drs", "Decision Reliability Score (DRS)", "Statistical trust formula quantifying deployment reliability across factuality and variance"),
      guide("model-evaluation", "Model Evaluation Engine", "Multi-turn evaluation signals measuring accuracy, reasoning stability, and prompt adherence"),
      guide("factuality-engine", "Factuality Engine", "Semantic claim extraction and ground-truth verification against trusted source material"),
      guide("hpi", "Hallucination Probability Index (HPI)", "Continuous probability modeling flagging fabrications, unsupported assertions, and risk levels"),
      guide("parallel-execution", "Parallel Execution Engine", "High-throughput async execution pipeline evaluating thousands of prompts across worker pools"),
      guide("semantic-intelligence", "Semantic Intelligence", "Vector embedding analysis, contextual drift detection, and semantic closeness scoring"),
    ],
  },
  {
    id: "platform",
    name: "Platform",
    guides: [
      guide("platform-user-flow", "End-to-End User Flow", "Acquisition, trial signup, team invites, Razorpay billing, enterprise provisioning, admin console, invoices, and password reset"),
      guide("platform-api-spec", "API & Functional Specification", "Endpoint catalogue, validation matrix, authorization rules, error envelope, and API QA checklist"),
      guide("platform-architecture", "Platform Architecture Flow", "Application boundaries, request flows, service areas, trust boundaries, and observability"),
    ],
  },
  {
    id: "community",
    name: "Community",
    guides: [
      guide("contributing", "Contributing Guide", "How to contribute new evaluation benchmarks, metrics, and provider connectors to OpenVals"),
      guide("security-policy", "Security Policy", "Vulnerability reporting guidelines, response timeline SLAs, and safe harbor protections"),
      guide("code-of-conduct", "Code of Conduct", "Community standards for fostering an inclusive, welcoming, and harassment-free environment"),
    ],
  },
  {
    id: "integrations",
    name: "Integrations",
    guides: [
      guide("integrations", "Inference & Model Integrations", "Connect Ollama, Hugging Face, OpenAI, Anthropic, Gemini, AWS Bedrock, and custom API endpoints"),
      guide("roadmap", "Platform Roadmap", "Milestones for v0.5.5, Trust Advisor v0.6.0, agentic evaluations, and cloud sandbox"),
      guide("vision", "Philosophy & Vision", "Our mission to provide transparent, open, and reproducible trust evaluation for enterprise AI"),
    ],
  },
  {
    id: "benchmarks",
    name: "Benchmarks",
    guides: [
      guide("benchmarking", "Multi-Model Benchmarking", "Side-by-side comparative benchmarking for local models and commercial LLM APIs"),
      guide("domains", "Supported Benchmark Domains", "Tailored validation suites for Finance, Healthcare, Legal, Developer, and Cybersecurity"),
      guide("metrics", "Metrics Explained", "Comprehensive metric guide: Accuracy, Variance, Reliability, DRS, HPI, and Latency"),
      guide("screenshots", "Screenshots & Previews", "Trust dashboard previews, single model executive reports, and dataset validation visual UI"),
      guide("reporting", "Executive Reporting", "Audit-ready executive PDF summaries, sample-level forensic breakdowns, and JSON exports"),
    ],
  },
  {
    id: "aixlence",
    name: "AIxLence",
    guides: [
      guide("aixlence-overview", "AIxLence Suite & 6 Pillars", "Evidence-backed enterprise AI readiness diagnostic, 6 foundation pillars, and gap analysis", "/aixlence-docs"),
      guide("aixlence-levels", "Capability Levels (L1–L3)", "Progressive unlocking from baseline metadata (L1) to 36-question diagnosis (L2) and value analytics (L3)", "/aixlence-docs/capability-levels"),
      guide("aixlence-simulator", "Investment Simulator & ROI", "DrPinnacle Value Realization Curve modeling captured returns, risk-adjusted ROI, and net value creation", "/aixlence-docs/investment-simulator"),
      guide("aixlence-roadmap", "Transformation Roadmap", "Sequenced 4-horizon execution blueprint (0–30d to 6–12m) and integrated solution accelerators", "/aixlence-docs/roadmap"),
    ],
  },
];
