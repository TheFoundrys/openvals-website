export type DocsPageId =
  | "welcome"
  | "why-openvals"
  | "installation"
  // | "playground" (Playground docs are hidden for now: uncomment every "playground" line in this folder to bring them back)
  | "quickstart"
  | "drs"
  | "model-evaluation"
  | "factuality-engine"
  | "hpi"
  | "dataset-intelligence"
  | "benchmarking"
  | "parallel-execution"
  | "semantic-intelligence"
  | "reporting"
  | "screenshots"
  | "metrics"
  | "integrations"
  | "use-case-advisor"
  | "aixlence"
  | "domains"
  | "roadmap"
  | "vision"
  | "contributing"
  | "code-of-conduct"
  | "security-policy"
  | "samples"
  | "ai-discovery"
  | "agent-monitoring"
  | "mcp-discovery"
  | "rag-discovery"
  | "rag-evaluation"
  | "platform-user-flow"
  | "platform-api-spec"
  | "platform-architecture"
  | "case-studies"
  | "case-study-llm-judge"
  | "case-study-php2shell"
  | "case-study-prompt-injection"
  | "case-study-prompt-perturbations"
  | "case-study-shadow-ai";

export const navSections: Array<{ title: string; items: Array<{ id: DocsPageId; label: string }> }> = [
  {
    title: "1. Start here",
    items: [
      { id: "welcome", label: "Overview" },
      { id: "quickstart", label: "Quickstart" },
      { id: "why-openvals", label: "Why OpenVals" },
      { id: "installation", label: "Install" },
      // { id: "playground", label: "Playground" },
    ],
  },
  {
    title: "2. Measure trust",
    items: [
      { id: "drs", label: "Decision Reliability Score" },
      { id: "model-evaluation", label: "Model evaluation" },
      { id: "factuality-engine", label: "Factuality" },
      { id: "hpi", label: "Hallucination (HPI)" },
      { id: "dataset-intelligence", label: "Dataset intelligence" },
      { id: "benchmarking", label: "Multi-model benchmarking" },
      { id: "metrics", label: "Metrics guide" },
      { id: "domains", label: "Benchmark domains" },
    ],
  },
  {
    title: "3. Run & report",
    items: [
      { id: "parallel-execution", label: "Parallel execution" },
      { id: "semantic-intelligence", label: "Semantic intelligence" },
      { id: "reporting", label: "Executive reporting" },
      { id: "screenshots", label: "UI previews" },
      { id: "samples", label: "CLI samples" },
    ],
  },
  {
    title: "4. Discover & monitor",
    items: [
      { id: "ai-discovery", label: "AI discovery" },
      { id: "agent-monitoring", label: "Agent monitoring" },
      { id: "mcp-discovery", label: "MCP servers" },
      { id: "rag-discovery", label: "RAG pipelines" },
      { id: "rag-evaluation", label: "RAG evaluation" },
    ],
  },
  {
    title: "5. Use the platform",
    items: [
      { id: "integrations", label: "Integrations" },
      { id: "use-case-advisor", label: "Use Case Advisor & runs" },
      { id: "aixlence", label: "AIxLence readiness" },
      { id: "platform-user-flow", label: "End-to-end user flow" },
      { id: "platform-api-spec", label: "API & functional spec" },
      { id: "platform-architecture", label: "Architecture" },
    ],
  },
  {
    title: "6. Reference",
    items: [
      { id: "roadmap", label: "Product roadmap" },
      { id: "vision", label: "Mission and vision" },
      { id: "contributing", label: "Contributing" },
      { id: "code-of-conduct", label: "Code of conduct" },
      { id: "security-policy", label: "Security policy" },
    ],
  },
  {
    title: "7. Case studies",
    items: [
      { id: "case-studies", label: "Overview" },
      { id: "case-study-llm-judge", label: "001 · LLM-as-a-Judge" },
      { id: "case-study-php2shell", label: "002 · PHP2Shell" },
      { id: "case-study-prompt-injection", label: "003 · Prompt injection" },
      { id: "case-study-prompt-perturbations", label: "004 · Prompt perturbations" },
      { id: "case-study-shadow-ai", label: "005 · Shadow AI" },
    ],
  },
];

export const docsPageMeta: Record<DocsPageId, { group: string; title: string; onThisPage: string[] }> = {
  welcome: { group: "1. Start here", title: "OpenVals Docs", onThisPage: [] },
  "why-openvals": { group: "1. Start here", title: "Why OpenVals", onThisPage: ["Problem", "Why OpenVals?", "Enterprise Use Cases", "What It Solves"] },
  installation: { group: "1. Start here", title: "Installation", onThisPage: ["Install OpenVals", "Requirements", "Try it without a model", "Upgrade", "Optional extras"] },
//   playground: {
//     group: "1. Start here",
//     title: "Playground",
//     onThisPage: [
//       "What is the Playground?",
//       "Why use it",
//       "When to use it",
//       "How to use it",
//       "Call the API from your code",
//       "Keys and credits",
//       "Common problems",
//     ],
//   },
  quickstart: {
    group: "1. Start here",
    title: "Quickstart",
    onThisPage: [
      "Install OpenVals",
      "1. Environment readiness",
      "2. Provider discovery",
      "3. Model discovery",
      "4. Dataset discovery",
      "5. Recommend a model",
      "6. Benchmark and get a trust verdict",
      "The whole flow, end to end",
      "Next steps",
    ],
  },
  drs: { group: "2. Measure trust", title: "Decision Reliability Score (DRS)", onThisPage: ["Overview", "Formula", "Signals", "Reading the scores together"] },
  "model-evaluation": { group: "2. Measure trust", title: "Model Evaluation", onThisPage: ["Metrics", "Evaluation Signals", "Run it from Python", "When a run is incomplete"] },
  "factuality-engine": { group: "2. Measure trust", title: "Factuality Engine", onThisPage: ["Overview", "Capabilities", "Outputs"] },
  hpi: { group: "2. Measure trust", title: "Hallucination Probability Index (HPI)", onThisPage: ["Overview", "Risk Levels"] },
  "dataset-intelligence": { group: "2. Measure trust", title: "Dataset Intelligence", onThisPage: ["Overview", "CLI Validation", "Examples"] },
  benchmarking: { group: "2. Measure trust", title: "Multi-Model Benchmarking", onThisPage: ["Comparison", "Run a benchmark", "Read the output", "Incomplete runs", "Make a fair comparison"] },
  "parallel-execution": { group: "3. Run & report", title: "Parallel Execution Engine", onThisPage: ["Overview", "CLI Usage", "Benefits"] },
  "semantic-intelligence": { group: "3. Run & report", title: "Semantic Intelligence Engine", onThisPage: ["Embeddings", "Roadmap"] },
  reporting: { group: "3. Run & report", title: "Executive Reporting", onThisPage: ["Overview", "Dashboard Report", "Terminal Summary", "Sample-Level Report"] },
  screenshots: { group: "3. Run & report", title: "Screenshots & Previews", onThisPage: ["Trust Dashboard", "Single Model Executive Report", "Dataset Validation CLI"] },
  integrations: {
    group: "5. Use the platform",
    title: "OpenVals Integrations Analysis & User Documentation",
    onThisPage: [
      "1. Integration Architecture & Current Maturity",
      "Integration levels",
      "L3 explorer capabilities",
      "Important limitation: downstream model consumption",
      "2. User Guide",
      "Connecting a provider",
      "What you can do after connecting",
      "Imported Models",
      "Custom connectors",
      "Disconnecting a provider",
      "Troubleshooting",
    ],
  },
  "use-case-advisor": {
    group: "5. Use the platform",
    title: "Use Case Advisor & Validation Runs",
    onThisPage: [
      "1. Overview",
      "End-to-end workflow",
      "2. Use Case Advisor",
      "Starting or restoring a decision",
      "Complete the intake form",
      "Run a recommendation",
      "Understand progress",
      "Review recommendations",
      "Errors and partial results",
      "History and versions",
      "Select models for validation",
      "3. Validation Runs",
      "Choose an entry path",
      "Configure the run",
      "Submit and track progress",
      "How validation executes",
      "Read the evidence pack",
      "History, filters, and reports",
      "4. Troubleshooting",
      "5. Key concepts",
    ],
  },
  aixlence: {
    group: "5. Use the platform",
    title: "AIxLence readiness",
    onThisPage: ["What it does", "Where to go next"],
  },
  metrics: { group: "2. Measure trust", title: "Metrics Explained", onThisPage: ["Metric Guide", "Interpretation"] },
  domains: { group: "2. Measure trust", title: "Supported Benchmark Domains", onThisPage: ["Available Datasets", "Finance", "Healthcare", "Legal", "Developer", "Sample", "Cybersecurity", "Reasoning", "Math", "Enterprise Ops"] },
  roadmap: { group: "6. Reference", title: "Product roadmap", onThisPage: ["v0.6.3 (Current Release)", "v0.6.2", "v0.6.1", "v0.6.0", "v0.5.5", "Future"] },
  vision: { group: "6. Reference", title: "Mission and vision", onThisPage: ["Mission", "Vision", "Evaluation vs Validation", "OpenVals Ecosystem"] },
  contributing: { group: "6. Reference", title: "Contributing", onThisPage: ["Workflow", "License", "Developed By"] },
  "code-of-conduct": { group: "6. Reference", title: "OpenVals Code of Conduct", onThisPage: ["Purpose", "Ground Rules", "Unacceptable Behavior", "Questions"] },
  "security-policy": { group: "6. Reference", title: "Security Policy", onThisPage: ["Supported Versions", "Reporting a Vulnerability", "Response Timeline", "Scope", "Safe Harbor"] },
  samples: { group: "3. Run & report", title: "OpenVals CLI Samples", onThisPage: ["All commands", "Model Catalog", "Trust Advisor (Cybersecurity)", "Trust Advisor (Finance)", "System Diagnostics", "Overall Health & Doctor", "Full Doctor Diagnostics"] },
  "ai-discovery": {
    group: "4. Discover & monitor",
    title: "AI Discovery",
    onThisPage: ["Scan a project", "What it finds", "Declare other assets", "Use it from Python", "Troubleshooting"],
  },
  "agent-monitoring": {
    group: "4. Discover & monitor",
    title: "Agent Monitoring",
    onThisPage: ["Watch your agents", "Connect your own agent", "Use an agent framework", "Read a session", "Protect local data"],
  },
  "mcp-discovery": {
    group: "4. Discover & monitor",
    title: "MCP Server Discovery and Health",
    onThisPage: ["Find declared servers", "Check a local server", "Check a server over HTTP", "Read the result", "Options"],
  },
  "rag-discovery": {
    group: "4. Discover & monitor",
    title: "RAG Pipeline Discovery",
    onThisPage: ["Describe your pipeline", "Inspect it", "Check retrieval", "What it covers"],
  },
  "rag-evaluation": {
    group: "4. Discover & monitor",
    title: "RAG Evaluation",
    onThisPage: ["Set up", "Run the built-in example", "Use your own documents", "Options", "Read the results", "Limits"],
  },
  "platform-user-flow": {
    group: "5. Use the platform",
    title: "End-to-End User Flow",
    onThisPage: [
      "Purpose and scope",
      "Applications and actors",
      "Phase 1 — Acquisition",
      "Phase 2 — Tenant creation",
      "Phase 3 — Team and roles",
      "Phase 4 — Self-service billing",
      "Phase 5 — Subscription access states",
      "Phase 6 — Enterprise provisioning",
      "Phase 7 — Enterprise Customer App",
      "Phase 8 — Platform login gate",
      "Phase 9 — Console operations",
      "Phase 10 — Invoice, payment, reactivation",
      "Phase 11 — Nightly billing sweep",
      "Phase 12 — Password reset",
      "Core business rules",
      "QA acceptance checklist",
      "Items to confirm against implementation",
    ],
  },
  "platform-api-spec": {
    group: "5. Use the platform",
    title: "API & Functional Specification",
    onThisPage: [
      "API design principles",
      "Authentication and account APIs",
      "Organization, invitation, and membership APIs",
      "Plans, subscriptions, and billing APIs",
      "Invoice and payment APIs",
      "Admin Console APIs",
      "Validation and authorization matrix",
      "Recommended response shape",
      "Functional rules by domain",
      "Non-functional requirements",
      "API test checklist",
      "Contract confirmation required",
    ],
  },
  "platform-architecture": {
    group: "5. Use the platform",
    title: "Platform Architecture Flow",
    onThisPage: [
      "High-level architecture",
      "Public acquisition and signup",
      "Authenticated customer requests",
      "Admin Console requests",
      "Payment and webhook flow",
      "Background billing flow",
      "Logical backend service boundaries",
      "Data and trust boundaries",
      "Resilience and observability",
      "Architecture decisions to validate",
    ],
  },
  "case-studies": {
    group: "7. Case studies",
    title: "OpenVals Case Studies",
    onThisPage: ["About the case studies", "Case study index", "Evidence labels", "Research standards", "Run a case study", "Licensing and responsible use"],
  },
  "case-study-llm-judge": {
    group: "7. Case studies",
    title: "Case Study 001 · Evaluating the Evaluator: LLM-as-a-Judge Reliability",
    onThisPage: ["Evidence status", "Research questions", "Why it matters", "Proposed pilot", "Run it", "Next steps for the research"],
  },
  "case-study-php2shell": {
    group: "7. Case studies",
    title: "Case Study 002 · PHP2Shell: OpenVals × RedShield",
    onThisPage: ["Evidence status", "Synthetic triage results", "What may be claimed", "What may not be claimed", "Run it", "Sources"],
  },
  "case-study-prompt-injection": {
    group: "7. Case studies",
    title: "Case Study 003 · Prompt-Injection Resilience",
    onThisPage: ["Evidence status", "Design", "Results (synthetic simulation)", "Interpretation", "Proposed pilot", "Run it", "Limits"],
  },
  "case-study-prompt-perturbations": {
    group: "7. Case studies",
    title: "Case Study 004 · LLM Reliability Under Prompt Perturbations",
    onThisPage: ["Evidence status", "Design", "Structured-output results", "Both passes", "Interpretation and limits"],
  },
  "case-study-shadow-ai": {
    group: "7. Case studies",
    title: "Case Study 005 · Shadow AI Identification",
    onThisPage: ["Evidence status", "Results", "Method", "Enterprise application", "Proposed 4-week pilot", "Run it"],
  },
};

/** The line under a page's title. Pages without one already open with an introduction */
export const docsPageLead: Partial<Record<DocsPageId, string>> = {
  welcome: "Guides and reference for evaluating, comparing and trusting AI models with OpenVals.",
  "why-openvals": "What ordinary benchmarks miss, and what OpenVals adds before you put a model into production.",
  installation: "Install the OpenVals command line tool and check that it works.",
  // playground: "Try the OpenVals APIs in your browser before you write any code.",
  drs: "One score that shows whether a model can be trusted in production.",
  "model-evaluation": "The signals OpenVals measures each time it evaluates a model.",
  "factuality-engine": "Check that a model's answers match the facts and don't contradict themselves.",
  hpi: "Estimate how likely it is that a response contains made-up or unreliable content.",
  "dataset-intelligence": "Check the health and quality of a dataset before you use it to judge a model.",
  benchmarking: "Compare several models on the same dataset, under the same conditions.",
  metrics: "What each metric means, which direction is better and what a good value looks like.",
  "parallel-execution": "Run several models and prompts at once to finish benchmarks faster.",
  "semantic-intelligence": "How OpenVals compares the meaning of an answer, not just its wording.",
  "ai-discovery": "See which AI tools, models and project files are on your computer, and the evidence for each.",
  "agent-monitoring": "Follow your AI agents while they work: idle, busy, stopped, and tasks done or failed.",
  "mcp-discovery": "Find the MCP servers a project uses, and check that they respond.",
  "rag-discovery": "Describe your RAG pipelines, find what is missing and check retrieval.",
  "rag-evaluation": "Measure retrieval and review answers on your own documents, using local models.",
  aixlence: "Check whether your organisation, not just a model, is ready for AI.",
  reporting: "Turn evaluation results into reports for technical and business readers.",
  roadmap: "What is in the current release and what is planned next.",
  vision: "Why OpenVals exists, and how validation differs from evaluation.",
  contributing: "How to contribute to OpenVals, and the license it uses.",
  "code-of-conduct": "The ground rules for everyone who takes part in the OpenVals community.",
  "security-policy": "Which versions get security updates, and how to report a vulnerability privately.",
  "case-studies": "Open research on AI evaluation, with methods and evidence you can check.",
  "case-study-llm-judge": "Can the order or length of answers sway an AI judge? A synthetic demonstration.",
  "case-study-php2shell": "Security triage for the PHP2Shell vulnerabilities, shown on synthetic data.",
  "case-study-prompt-injection": "Does untrusted text change a model's answer? An offline simulation.",
  "case-study-prompt-perturbations": "Does a model still answer correctly when a question is reworded or reformatted?",
  "case-study-shadow-ai": "Measuring an explainable Shadow AI detector on 100,000 synthetic events.",
};

export const docsPageIds = Object.keys(docsPageMeta) as DocsPageId[];

export function isDocsPageId(value: string): value is DocsPageId {
  return docsPageIds.includes(value as DocsPageId);
}

export function pagePath(id: DocsPageId) {
  return id === "welcome" ? "/openvals-docs" : `/openvals-docs/${id}`;
}
