import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLdScript from "@/components/JsonLd";
import { AGGREGATED_MODELS, type AggregatedModel } from "@/components/modelBenchmarkData";
import { LEADERBOARD_META, MIN_RUNS_TO_RANK, getLeaderboardRow } from "@/lib/leaderboard";
import { METRIC_STATS, type MetricStats } from "@/lib/methodologyStats";
import { cleanProviderName, formatLatency, formatParams, modelHref, providerHref } from "@/lib/modelFormat";
import { createPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structuredData";
import CopyName from "./CopyName";
import ModelTabs from "./ModelTabs";
import styles from "./model.module.css";

const SIGNUP_URL = "https://prod.openvalidations.com/auth/signup";
const MORE_MODELS = 6;

const MODEL_BY_ID = new Map(AGGREGATED_MODELS.map((m) => [m.id, m]));

// Every model is known at build time; anything else is a 404
export const dynamicParams = false;
export const generateStaticParams = () => AGGREGATED_MODELS.map(({ id }) => ({ id }));

type Params = { params: Promise<{ id: string }> };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** "3B · 3.2 GB", or "" when neither is known */
const sizeText = (m: AggregatedModel) => [m.params && formatParams(m.params), m.size].filter(Boolean).join(" · ");

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const model = MODEL_BY_ID.get((await params).id);
  if (!model) return {};
  const provider = cleanProviderName(model.lab);
  return createPageMetadata({
    title: `${model.name} by ${provider}`,
    description: `OpenVals evaluation of ${provider} ${model.name}: DRS Trust Score ${model.drs}, accuracy ${model.accuracy}, latency ${formatLatency(model.latency)}, from ${plural(model.runsCount, "run")}.`,
    path: modelHref(model.id),
  });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function formatDay(iso: string | null) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

const formatMedian = (metric: MetricStats) =>
  metric.unit === "ms" ? formatLatency(String(metric.median)) : metric.median.toFixed(3);

/** /models/marco-o1-7b-7b: everything OpenVals has measured for one model */
export default async function ModelPage({ params }: Params) {
  const model = MODEL_BY_ID.get((await params).id);
  if (!model) notFound();

  const provider = cleanProviderName(model.lab);
  const ranked = getLeaderboardRow(model);
  const runs = [...model.rawRuns].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || b.runIndex - a.runIndex);
  const lastEvaluated = runs[0]?.date ?? null;
  const score = Math.round(model.drsNum * 100);
  const siblings = AGGREGATED_MODELS.filter((m) => m.id !== model.id && cleanProviderName(m.lab) === provider).sort(
    (a, b) => b.drsNum - a.drsNum,
  );

  const facts: Array<[string, string]> = [
    ["Parameters", model.params ? formatParams(model.params) : "—"],
    ["File size", model.size || "—"],
    ["Evaluation runs", String(model.runsCount)],
    ["Last evaluated", formatDay(lastEvaluated)],
  ];

  const modelCard = (
    <div className={styles.columns}>
      <article className={styles.card}>
        <h2 className={styles.sectionTitle}>{model.name}</h2>
        <p className={styles.lead}>
          <strong>{model.name}</strong> is a model from {provider}
          {sizeText(model) && ` (${sizeText(model)})`}. OpenVals has evaluated it in {plural(model.runsCount, "run")}
          {lastEvaluated && `, most recently on ${formatDay(lastEvaluated)}`}.
          {model.runsCount > 1 && " The scores below are averages across those runs."}
        </p>

        <h3 className={styles.sectionTitle}>Evaluation results</h3>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Metric</th>
                <th scope="col" className={styles.num}>
                  This model
                </th>
                <th scope="col" className={styles.num}>
                  Median run
                </th>
                <th scope="col">Better</th>
              </tr>
            </thead>
            <tbody>
              {METRIC_STATS.map((metric) => (
                <tr key={metric.key}>
                  <th scope="row">
                    {metric.name}
                    <span className={styles.metricNote}>{metric.measures}</span>
                  </th>
                  <td className={`${styles.num} ${styles.value}`}>
                    {metric.unit === "ms" ? formatLatency(model.latency) : model[metric.key]}
                  </td>
                  <td className={styles.num}>{formatMedian(metric)}</td>
                  <td>{metric.better}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.note}>
          “Median run” is the middle result across all {METRIC_STATS[0].runs} OpenVals evaluation runs.{" "}
          <Link href="/methodology">How we measure</Link>
        </p>
      </article>

      <aside className={styles.side}>
        <section className={styles.sideSection}>
          <h2 className={styles.sideTitle}>DRS Trust Score</h2>
          <p className={styles.score}>
            {score}
            <span>/100</span>
          </p>
          <span className={styles.meter} aria-hidden="true">
            <span style={{ width: `${score}%` }} />
          </span>
          <p className={styles.note}>
            {ranked ? (
              <>
                Ranked{" "}
                <Link href="/openvals-index">
                  #{ranked.rank} of {LEADERBOARD_META.rankedCount}
                </Link>{" "}
                models with {MIN_RUNS_TO_RANK} or more runs.
              </>
            ) : (
              `Not ranked yet: ${model.runsCount} of the ${MIN_RUNS_TO_RANK} runs needed.`
            )}
          </p>
        </section>

        <section className={styles.sideSection}>
          <h2 className={styles.sideTitle}>Model details</h2>
          <dl className={styles.facts}>
            <div>
              <dt>Provider</dt>
              <dd>
                <Link href={providerHref(provider)}>{provider}</Link>
              </dd>
            </div>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {siblings.length > 0 && (
          <section className={styles.sideSection}>
            <h2 className={styles.sideTitle}>More from {provider}</h2>
            <ul className={styles.more}>
              {siblings.slice(0, MORE_MODELS).map((m) => (
                <li key={m.id}>
                  <Link href={modelHref(m.id)} prefetch={false}>
                    <span className={styles.moreName}>{m.name}</span>
                    <span className={styles.moreMeta}>
                      {[sizeText(m), `DRS ${Math.round(m.drsNum * 100)}`].filter(Boolean).join(" · ")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {siblings.length > MORE_MODELS && (
              <Link href={providerHref(provider)} className={styles.allLink}>
                All {siblings.length + 1} models
              </Link>
            )}
          </section>
        )}
      </aside>
    </div>
  );

  const runsTable = (
    <div className={styles.runs}>
      <h2 className={styles.sectionTitle}>Evaluation runs</h2>
      <p className={styles.lead}>Every OpenVals run of {model.name}, newest first.</p>
      <div className={styles.tableWrap}>
        <table className={`${styles.table} ${styles.runsTable}`}>
          <thead>
            <tr>
              <th scope="col">Run</th>
              <th scope="col">Date</th>
              {["DRS", "Accuracy", "Semantic", "Factuality", "Hallucination", "Safety", "Reliability", "Latency"].map((h) => (
                <th key={h} scope="col" className={styles.num}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr key={run.runIndex}>
                <th scope="row">#{run.runIndex}</th>
                <td>{formatDay(run.date)}</td>
                <td className={`${styles.num} ${styles.value}`}>{run.drs}</td>
                {[run.accuracy, run.semantic, run.factuality, run.hallucination, run.safety, run.reliability].map((v, i) => (
                  <td key={i} className={styles.num}>
                    {v}
                  </td>
                ))}
                <td className={styles.num}>{formatLatency(run.latency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <>
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Models", path: "/models" },
          { name: model.name, path: modelHref(model.id) },
        ])}
      />
      <Header />
      <main className={styles.page}>
        <div className={styles.container}>
          <div className={styles.titleRow}>
            <span className={styles.avatar} aria-hidden="true">
              {provider.slice(0, 1)}
            </span>
            <h1 className={styles.title}>
              <Link href={providerHref(provider)}>{provider}</Link>
              <span className={styles.slash}>/</span>
              {model.name}
            </h1>
            <CopyName name={model.name} />
          </div>
          <ul className={styles.tags} aria-label="Summary">
            {model.params && <li>{formatParams(model.params)} parameters</li>}
            {model.size && <li>{model.size}</li>}
            <li>DRS {score}</li>
            {ranked && <li>Rank #{ranked.rank}</li>}
            <li>{plural(model.runsCount, "evaluation run")}</li>
          </ul>

          <ModelTabs
            tabs={[
              { id: "card", label: "Model card", content: modelCard },
              { id: "runs", label: "Evaluation runs", count: model.runsCount, content: runsTable },
            ]}
            actions={
              <a href={SIGNUP_URL} target="_blank" rel="noopener noreferrer" className={styles.primaryBtn}>
                Evaluate in workspace <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            }
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
