/**
 * The docs hub as a transit map: each topic is a line, each guide a stop.
 * Positions are in map units (MAP_WIDTH × MAP_HEIGHT). To add a guide, add a
 * stop on its line's route; `label` is the side its title sits on.
 */

export const MAP_WIDTH = 1320;
export const MAP_HEIGHT = 980;

type Point = [x: number, y: number];

export type Stop = {
  id: string;
  title: string;
  description: string;
  href: string;
  at: Point;
  label: "above" | "below";
};

export type Line = {
  id: string;
  name: string;
  color: string;
  /** Text that is readable on that colour */
  ink: string;
  /** Corner points. Ends far outside the map run off the edge of the screen */
  route: Point[];
  /** Seconds a train takes end to end */
  trip: number;
  stops: Stop[];
};

/** Far enough to leave any screen */
const OFF = 1400;

const stop = (id: string, title: string, description: string, at: Point, label: Stop["label"], href?: string): Stop => ({
  id,
  title,
  description,
  at,
  label,
  href: href ?? (id === "welcome" ? "/openvals-docs" : `/openvals-docs/${id}`),
});

export const LINES: Line[] = [
  {
    id: "start",
    name: "Start here",
    color: "#2563eb",
    ink: "#ffffff",
    route: [[-OFF, 120], [640, 120], [920, 400], [MAP_WIDTH + OFF, 400]],
    trip: 26,
    stops: [
      stop("welcome", "OpenVals Docs", "Guides and reference for evaluating, comparing and trusting AI models with OpenVals", [70, 120], "above"),
      stop("quickstart", "CLI Quickstart", "Same recommended journey: readiness through TRI + DRS trust verdict", [235, 120], "below"),
      stop("installation", "CLI & Installation", "Tools for agents and humans to install openvals and inspect local environments", [400, 120], "above"),
      stop("why-openvals", "Why OpenVals", "Understanding LLM drift, hallucination risk, and how systematic evaluations protect deployments", [560, 120], "below"),
      stop("dataset-intelligence", "Dataset Intelligence", "CLI and API for schema validation, semantic diversity, and dataset balance auditing", [985, 400], "below"),
      stop("samples", "CLI Samples & Doctor", "Terminal commands, doctor diagnostics, health inspections, and trust advisor outputs", [1150, 400], "below"),
    ],
  },
  {
    id: "trust",
    name: "Trust engines",
    color: "#e11d48",
    ink: "#ffffff",
    route: [[MAP_WIDTH + OFF, 120], [860, 120], [580, 400], [-OFF, 400]],
    trip: 30,
    stops: [
      stop("drs", "Decision Reliability Score (DRS)", "Statistical trust formula quantifying deployment reliability across factuality and variance", [1250, 120], "above"),
      stop("model-evaluation", "Model Evaluation Engine", "Multi-turn evaluation signals measuring accuracy, reasoning stability, and prompt adherence", [1085, 120], "below"),
      stop("factuality-engine", "Factuality Engine", "Semantic claim extraction and ground-truth verification against trusted source material", [925, 120], "above"),
      stop("hpi", "Hallucination Probability Index (HPI)", "Continuous probability modeling flagging fabrications, unsupported assertions, and risk levels", [490, 400], "below"),
      stop("parallel-execution", "Parallel Execution Engine", "High-throughput async execution pipeline evaluating thousands of prompts across worker pools", [300, 400], "above"),
      stop("semantic-intelligence", "Semantic Intelligence", "Vector embedding analysis, contextual drift detection, and semantic closeness scoring", [110, 400], "below"),
    ],
  },
  {
    id: "platform",
    name: "Platform",
    color: "#06b6d4",
    ink: "#0b0f19",
    route: [[-OFF, 260], [1110, 260], [1310, 460], [MAP_WIDTH + OFF, 460]],
    trip: 34,
    stops: [
      stop("platform-user-flow", "End-to-End User Flow", "Acquisition, trial signup, team invites, Razorpay billing, enterprise provisioning, admin console, invoices, and password reset", [150, 260], "above"),
      stop("platform-api-spec", "API & Functional Specification", "Endpoint catalogue, validation matrix, authorization rules, error envelope, and API QA checklist", [410, 260], "above"),
      stop("platform-architecture", "Platform Architecture Flow", "Application boundaries, request flows, service areas, trust boundaries, and observability", [985, 260], "below"),
    ],
  },
  {
    id: "benchmarks",
    name: "Benchmarks",
    color: "#16a34a",
    ink: "#0b0f19",
    route: [[-OFF, 540], [400, 540], [540, 680], [960, 680], [1100, 540], [MAP_WIDTH + OFF, 540]],
    trip: 28,
    stops: [
      stop("benchmarking", "Multi-Model Benchmarking", "Side-by-side comparative benchmarking for local models and commercial LLM APIs", [110, 540], "below"),
      stop("domains", "Supported Benchmark Domains", "Tailored validation suites for Finance, Healthcare, Legal, Developer, and Cybersecurity", [300, 540], "above"),
      stop("metrics", "Metrics Explained", "Comprehensive metric guide: Accuracy, Variance, Reliability, DRS, HPI, and Latency", [735, 680], "below"),
      stop("screenshots", "Screenshots & Previews", "Trust dashboard previews, single model executive reports, and dataset validation visual UI", [895, 680], "above"),
      stop("reporting", "Executive Reporting", "Audit-ready executive PDF summaries, sample-level forensic breakdowns, and JSON exports", [1200, 540], "below"),
    ],
  },
  {
    id: "community",
    name: "Community",
    color: "#f5b301",
    ink: "#0b0f19",
    route: [[MAP_WIDTH + OFF, 680], [1020, 680], [790, 910], [-OFF, 910]],
    trip: 32,
    stops: [
      stop("contributing", "Contributing Guide", "How to contribute new evaluation benchmarks, metrics, and provider connectors to OpenVals", [1250, 680], "below"),
      stop("security-policy", "Security Policy", "Vulnerability reporting guidelines, response timeline SLAs, and safe harbor protections", [1090, 680], "above"),
      stop("code-of-conduct", "Code of Conduct", "Community standards for fostering an inclusive, welcoming, and harassment-free environment", [560, 910], "below"),
    ],
  },
  {
    id: "integrations",
    name: "Integrations",
    color: "#f2660f",
    ink: "#0b0f19",
    route: [[MAP_WIDTH + OFF, 810], [690, 810]],
    trip: 22,
    stops: [
      stop("integrations", "Inference & Model Integrations", "Connect Ollama, Hugging Face, OpenAI, Anthropic, Gemini, AWS Bedrock, and custom API endpoints", [1210, 810], "below"),
      stop("roadmap", "Platform Roadmap", "Milestones for v0.5.5, Trust Advisor v0.6.0, agentic evaluations, and cloud sandbox", [1010, 810], "below"),
      stop("vision", "Philosophy & Vision", "Our mission to provide transparent, open, and reproducible trust evaluation for enterprise AI", [690, 810], "below"),
    ],
  },
  {
    id: "aixlence",
    name: "AIxLence",
    color: "#7c3aed",
    ink: "#ffffff",
    route: [[-OFF, 790], [490, 790], [750, 530], [820, 530]],
    trip: 24,
    stops: [
      stop("aixlence-overview", "AIxLence Suite & 6 Pillars", "Evidence-backed enterprise AI readiness diagnostic, 6 foundation pillars, and gap analysis", [80, 790], "above", "/aixlence-docs"),
      stop("aixlence-levels", "Capability Levels (L1–L3)", "Progressive unlocking from baseline metadata (L1) to 36-question diagnosis (L2) and value analytics (L3)", [250, 790], "below", "/aixlence-docs/capability-levels"),
      stop("aixlence-simulator", "Investment Simulator & ROI", "DrPinnacle Value Realization Curve modeling captured returns, risk-adjusted ROI, and net value creation", [410, 790], "above", "/aixlence-docs/investment-simulator"),
      stop("aixlence-roadmap", "Transformation Roadmap", "Sequenced 4-horizon execution blueprint (0–30d to 6–12m) and integrated solution accelerators", [820, 530], "above", "/aixlence-docs/roadmap"),
    ],
  },
];

/** An SVG path through the points, with rounded corners */
export function routePath(points: Point[], radius = 44): string {
  const toward = ([x, y]: Point, [tx, ty]: Point): string => {
    const length = Math.hypot(tx - x, ty - y);
    const t = Math.min(radius, length / 2) / length;
    return `${(x + (tx - x) * t).toFixed(1)},${(y + (ty - y) * t).toFixed(1)}`;
  };
  return points
    .map((p, i) => {
      if (i === 0) return `M${p}`;
      if (i === points.length - 1) return `L${p}`;
      return `L${toward(p, points[i - 1])} Q${p} ${toward(p, points[i + 1])}`;
    })
    .join(" ");
}
