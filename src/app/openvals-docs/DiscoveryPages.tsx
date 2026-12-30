import Link from "next/link";
import type { ReactNode } from "react";
import CopyableCodeBlock from "./CopyableCodeBlock";
import { BulletList, DocsTable, H2, Paragraph } from "./DocBlocks";
import { pagePath } from "./docsData";

/**
 * Guides for the discovery and monitoring commands: scan, agents, mcp, rag and rag-eval.
 * Commands and outputs were checked against OpenVals 0.6.3. Keep heading text free of
 * punctuation, so the "On this page" links match.
 */

const SOURCE = "https://github.com/vishwanathakuthota/openvals";

function A({ href, children }: { href: string; children: ReactNode }) {
  const style = { color: "var(--docs-heading)", textDecoration: "underline", textUnderlineOffset: "3px" };
  return href.startsWith("http") ? (
    <a href={href} target="_blank" rel="noopener noreferrer" style={style}>
      {children}
    </a>
  ) : (
    <Link href={href} style={style}>
      {children}
    </Link>
  );
}

/** A table cell holding a command, file name or option */
const c = (text: string) => <code key={text}>{text}</code>;

export function AiDiscoveryPage() {
  return (
    <>
      <Paragraph>
        <code>openvals scan</code> lists the AI tools, models and project files it finds on your computer. For each one it
        shows the state and the evidence. It needs no model or API key, and it captures one moment. To follow agents as
        they work, use <A href={pagePath("agent-monitoring")}>Agent monitoring</A>.
      </Paragraph>

      <H2>Scan a project</H2>
      <CopyableCodeBlock>{`openvals scan --project .`}</CopyableCodeBlock>
      <Paragraph>To save the result as JSON too, give a new file name. OpenVals does not overwrite an existing report.</Paragraph>
      <CopyableCodeBlock>{`openvals scan --project . --output inventory.json`}</CopyableCodeBlock>
      <Paragraph>Part of the output from OpenVals 0.6.3:</Paragraph>
      <CopyableCodeBlock>{`ASSET             STATE          NAME  (EVIDENCE)
package           installed      chromadb  (Python 0.6.3)
mcp               configured     product-docs  (.mcp.json)
mcp               disabled       legacy-docs  (.mcp.json)
agent             busy           demo  (AgentMonitor)`}</CopyableCodeBlock>

      <H2>What it finds</H2>
      <DocsTable
        headers={["Finding", "What it tells you"]}
        rows={[
          ["Hardware", "Processor, memory, free disk space and GPU of this computer."],
          ["Python package", "A supported AI package is installed in the Python environment OpenVals runs in."],
          ["Running client or runtime", "A matching process is visible. It may be idle."],
          ["Ollama model", "Installed means it is on this computer. Loaded means it is in memory. Neither means it is answering now."],
          ["Model weights", "A GGUF or safetensors file is in the project folder or its models folder. Deeper folders are not checked."],
          ["Chroma database", "A chroma.sqlite3 file is in the project folder."],
          ["MCP server", "A declaration was found in a project settings file. The server is not started or contacted."],
          ["Agent session", "An agent that uses AgentMonitor saved a snapshot."],
        ]}
      />

      <H2>Declare other assets</H2>
      <Paragraph>
        Some assets cannot be detected. List them in <code>openvals.inventory.json</code> in the project folder. The kind can be
        agent, rag, mcp, model, vector_store, embedding or tool. Keep passwords and keys out of this file.
      </Paragraph>
      <CopyableCodeBlock>{`{
  "assets": [
    {"kind": "rag", "name": "product-docs"}
  ]
}`}</CopyableCodeBlock>
      <Paragraph>
        The scan then shows <code>product-docs</code> as configured. This means it was declared, not that it is working.
      </Paragraph>

      <H2>Use it from Python</H2>
      <CopyableCodeBlock>{`from openvals.diagnostics.inventory import scan

snapshot = scan(project=".")
for item in snapshot["observations"]:
    print(item["kind"], item["name"], item["state"])`}</CopyableCodeBlock>

      <H2>Troubleshooting</H2>
      <DocsTable
        headers={["Message", "What to do"]}
        rows={[
          ["missing", "An optional file was not found. You can ignore this if you don't use that file."],
          ["unavailable or invalid", "Check the file's permissions and JSON. For Ollama, check that it is running."],
          ["The output file already exists", "Choose a new file name."],
        ]}
      />
      <Paragraph>Before you share a report, check it for hardware details, asset names and file names.</Paragraph>
    </>
  );
}

export function AgentMonitoringPage() {
  return (
    <>
      <Paragraph>
        <code>openvals agents</code> shows whether your agents are idle, busy or stopped, and how many tasks each one has
        finished or failed. It shows only agents that report to it, so you add a few lines to your own code first.
      </Paragraph>

      <H2>Watch your agents</H2>
      <CopyableCodeBlock>{`openvals agents --watch 1`}</CopyableCodeBlock>
      <Paragraph>
        The number is how often the view refreshes, in seconds. Press Ctrl+C to stop watching; the agents keep running. Without{" "}
        <code>--watch</code> you get one snapshot. Seeing no sessions is normal before your first agent starts.
      </Paragraph>

      <H2>Connect your own agent</H2>
      <Paragraph>Keep the outer block open while the agent runs, and wrap each request in the inner one.</Paragraph>
      <CopyableCodeBlock>{`from openvals.diagnostics.agents import AgentMonitor

def handle_request(text):
    return text.upper()

with AgentMonitor("support", project=".") as worker:
    for request in ["first", "second"]:
        with worker.task():
            print(handle_request(request))`}</CopyableCodeBlock>
      <Paragraph>Run the agent and the watcher with the same project folder. The agent must be able to write to it.</Paragraph>

      <H2>Use an agent framework</H2>
      <Paragraph>For LangChain and LangGraph, wrap the runnable or compiled graph:</Paragraph>
      <CopyableCodeBlock>{`from openvals.diagnostics.agent_adapters import MonitoredAgent

with MonitoredAgent(graph, "support") as agent:
    result = agent.invoke(state)`}</CopyableCodeBlock>
      <Paragraph>For CrewAI, wrap the crew:</Paragraph>
      <CopyableCodeBlock>{`with MonitoredAgent(crew, "research") as agent:
    result = agent.invoke(inputs={"topic": "service quality"})`}</CopyableCodeBlock>
      <Paragraph>
        Each call counts as one task, and steps inside it are not shown. LangChain was tested by the OpenVals team with the real
        package. LangGraph and CrewAI were tested with stand-ins, so try them with your version first.
      </Paragraph>

      <H2>Read a session</H2>
      <DocsTable
        headers={["Value", "Meaning"]}
        rows={[
          ["idle", "The agent is running and has no active task."],
          ["busy", "The agent has at least one active task."],
          ["stopped", "The agent closed normally."],
          ["stale", "No update for more than 120 seconds. Treat its numbers as old."],
          ["active, done, failed", "Tasks running, finished and failed in this session. A cancelled task counts as failed."],
          ["age", "Seconds since the agent last saved its snapshot."],
          ["RSS and CPU", "Memory in bytes and total processor seconds for the whole Python process."],
        ]}
      />
      <Paragraph>
        Agents in the same Python process share memory and CPU numbers, so don&apos;t add them together.
      </Paragraph>

      <H2>Protect local data</H2>
      <Paragraph>
        Snapshots are saved in <code>.openvals/agents/</code>. They hold agent names, process IDs and counts, not prompts or
        answers. Keep the folder out of Git:
      </Paragraph>
      <CopyableCodeBlock>{`.openvals/agents/`}</CopyableCodeBlock>
      <Paragraph>
        The <A href={`${SOURCE}/blob/v0.6.3/docs/agent-monitoring.md`}>full guide on GitHub</A> includes a 20-second demo and an
        exercise with five local models.
      </Paragraph>
    </>
  );
}

export function McpDiscoveryPage() {
  return (
    <>
      <Paragraph>
        <code>openvals mcp</code> finds the MCP servers declared in a project. It can also check that a server you trust responds,
        and list its tools. It never calls those tools.
      </Paragraph>

      <H2>Find declared servers</H2>
      <CopyableCodeBlock>{`openvals mcp --project .`}</CopyableCodeBlock>
      <Paragraph>This only reads files. It does not start a server or open a URL. OpenVals looks in three places:</Paragraph>
      <DocsTable
        headers={["File", "Key it reads"]}
        rows={[
          [c(".mcp.json"), c("mcpServers")],
          [c(".cursor/mcp.json"), c("mcpServers")],
          [c(".vscode/mcp.json"), c("servers")],
        ]}
      />
      <Paragraph>Each server is reported with its file and state:</Paragraph>
      <CopyableCodeBlock>{`{
  "name": "product-docs",
  "source": ".mcp.json",
  "transport": "url",
  "state": "configured"
}`}</CopyableCodeBlock>
      <Paragraph>
        Configured means a declaration exists, not that the server works. Subfolders and your personal editor settings are not read.
      </Paragraph>

      <H2>Check a local server</H2>
      <Paragraph>Give the command that starts the server as a JSON list:</Paragraph>
      <CopyableCodeBlock>{`openvals mcp --stdio '["python3","examples/mcp_demo.py"]'`}</CopyableCodeBlock>
      <Paragraph>
        The demo server is in the <A href={SOURCE}>OpenVals source code</A>. Part of its result:
      </Paragraph>
      <CopyableCodeBlock>{`"health": "responsive",
"inventory": "complete",
"tools": ["ticket_count", "ticket_status"],
"ping_ms": 0.083`}</CopyableCodeBlock>
      <Paragraph>
        Only run commands you trust. This starts a real program with your permissions. Don&apos;t put passwords or keys in the command.
      </Paragraph>

      <H2>Check a server over HTTP</H2>
      <CopyableCodeBlock>{`openvals mcp --http https://learn.microsoft.com/api/mcp --timeout 30`}</CopyableCodeBlock>
      <Paragraph>
        If the server needs a token, save it in an environment variable and pass the variable&apos;s name, never the token itself:
      </Paragraph>
      <CopyableCodeBlock>{`openvals mcp --http "$MCP_URL" --token-env MCP_ACCESS_TOKEN`}</CopyableCodeBlock>
      <Paragraph>
        OpenVals supports Streamable HTTP and needs HTTPS, except for a server on your own computer used without a token. It does not
        support OAuth login, token refresh, redirects or the older HTTP+SSE transport.
      </Paragraph>

      <H2>Read the result</H2>
      <DocsTable
        headers={["Field", "Meaning"]}
        rows={[
          [c("health"), "Responsive means the server started a session and answered a ping. Unverified means this could not be confirmed."],
          [c("ping_ms"), "Time for one ping, without start-up time."],
          [c("inventory"), "Complete means every page of tools was read. Unsupported means the server offers no tools. Unknown means there is no reliable list."],
          [c("tools"), "The tool names the server lists. Seeing a tool does not mean you are allowed to use it."],
          [c("error"), "What went wrong. The stage field shows where."],
        ]}
      />

      <H2>Options</H2>
      <DocsTable
        headers={["Option", "What it does"]}
        rows={[
          [c("--timeout"), "Seconds to wait, from 1 to 120. The default is 10."],
          [c("--watch"), "Repeat the check, with this many seconds between checks."],
          [c("--output"), "Save one result as a new JSON file. It cannot be used with --watch."],
        ]}
      />
    </>
  );
}

export function RagDiscoveryPage() {
  return (
    <>
      <Paragraph>
        <code>openvals rag</code> shows the retrieval-augmented generation (RAG) pipelines declared in a project, what is missing from
        each description, and the result of the last retrieval check. It is new in OpenVals 0.6.3. It never opens your database or runs
        your project&apos;s code.
      </Paragraph>

      <H2>Describe your pipeline</H2>
      <Paragraph>
        Create <code>openvals.rag.json</code> in the project folder. Use simple labels, and keep passwords and document text out of it.
      </Paragraph>
      <CopyableCodeBlock>{`{
  "pipelines": [{
    "name": "support",
    "source": "product-faq",
    "ingestion": "daily-import",
    "embedding": "support-encoder",
    "store": "chroma",
    "collection": "faq",
    "retriever": "cosine",
    "reranker": "support-reranker",
    "top_k": 3,
    "chunk_size": 512,
    "overlap": 64
  }]
}`}</CopyableCodeBlock>
      <Paragraph>
        Names can have up to 64 letters, digits, underscores or hyphens. The reranker is optional. Use the same unit for the chunk size
        and overlap.
      </Paragraph>

      <H2>Inspect it</H2>
      <CopyableCodeBlock>{`openvals rag --project .`}</CopyableCodeBlock>
      <Paragraph>
        The result is JSON. A configuration marked complete has every required field; otherwise, <code>missing</code> lists what to add.
        Use <code>--output report.json</code> to save it, or <code>--watch 5</code> to refresh it every five seconds.
      </Paragraph>

      <H2>Check retrieval</H2>
      <Paragraph>
        Test one query from Python. Pass a function that returns document IDs in ranked order, and the ID you expect to find.
      </Paragraph>
      <CopyableCodeBlock>{`from openvals.diagnostics.rag import check_retrieval

result = check_retrieval(".", "support", lambda: ["faq-2", "faq-1"], "faq-1")
print(result["status"], result["rank"])  # hit 2`}</CopyableCodeBlock>
      <DocsTable
        headers={["Status", "Meaning"]}
        rows={[
          ["hit", "The expected document was returned. The rank shows its position."],
          ["miss", "The expected document was not returned."],
          ["error", "Your function failed or returned invalid data."],
          ["unverified", "No check has been recorded yet."],
          ["invalid", "The saved record cannot be trusted."],
          ["stale", "The last check is more than 120 seconds old."],
        ]}
      />
      <Paragraph>
        Only the latest result is kept, in <code>.openvals/rag</code>. It holds the time, status, rank and latency, not your query or
        document IDs.
      </Paragraph>

      <H2>What it covers</H2>
      <BulletList
        items={[
          "It looks for the Python packages chromadb, faiss-cpu, qdrant-client, pymilvus, weaviate-client and pgvector.",
          "It looks for Chroma and FAISS files in the project folder.",
          "It does not find remote stores, embeddings or import jobs on its own.",
          "A retrieval check covers one query. It does not measure answer quality.",
        ]}
      />
      <Paragraph>
        To measure retrieval and answers over many questions, use <A href={pagePath("rag-evaluation")}>RAG evaluation</A>.
      </Paragraph>
    </>
  );
}

export function RagEvaluationPage() {
  return (
    <>
      <Paragraph>
        <code>openvals rag-eval</code> tests a full RAG workflow on your computer: it finds passages, writes an answer and asks one or
        more local models to review it. It is new in OpenVals 0.6.3 and needs no paid API.
      </Paragraph>

      <H2>Set up</H2>
      <Paragraph>Install OpenVals with the RAG extra. Python 3.12 is recommended.</Paragraph>
      <CopyableCodeBlock>{`python3 -m pip install "openvals[rag]==0.6.3"`}</CopyableCodeBlock>
      <Paragraph>
        Start <A href="https://ollama.com/">Ollama</A> and download the default models. They can take several gigabytes.
      </Paragraph>
      <CopyableCodeBlock>{`ollama pull nomic-embed-text
ollama pull llama3
ollama pull mistral
ollama pull deepseek-r1`}</CopyableCodeBlock>

      <H2>Run the built-in example</H2>
      <Paragraph>Check that everything is ready, then run it:</Paragraph>
      <CopyableCodeBlock>{`openvals rag-eval --check
openvals rag-eval --top-k 2 --output rag-runs`}</CopyableCodeBlock>
      <Paragraph>
        It asks six questions about made-up company policies. The policies don&apos;t answer one of them, so the correct reply to that
        question is UNKNOWN.
      </Paragraph>

      <H2>Use your own documents</H2>
      <Paragraph>
        Put one short passage in each <code>.txt</code> or <code>.md</code> file, all in one folder. Each can have up to 2,000
        characters. The file name without its ending is the passage ID. Then write your questions in a JSON file:
      </Paragraph>
      <CopyableCodeBlock>{`[
  {"question": "When are travel claims due?", "expected": ["travel"], "reference": "Within 14 days"},
  {"question": "What is the parking allowance?", "expected": [], "reference": "UNKNOWN"}
]`}</CopyableCodeBlock>
      <Paragraph>
        List every passage ID that helps answer the question. Use an empty list and UNKNOWN only when your documents have no answer.
      </Paragraph>
      <CopyableCodeBlock>{`openvals rag-eval \\
  --documents ./docs \\
  --dataset ./questions.json \\
  --embedding nomic-embed-text \\
  --model llama3 \\
  --judge mistral \\
  --top-k 1`}</CopyableCodeBlock>
      <Paragraph>OpenVals builds a temporary Chroma collection from these files. It does not connect to your production index.</Paragraph>

      <H2>Options</H2>
      <DocsTable
        headers={["Option", "What it does"]}
        rows={[
          [c("--check"), "Check your files, models and settings without running the test."],
          [c("--top-k"), "How many passages to retrieve. The default is 2, and it can't be more than the number of passages or 100."],
          [c("--embedding"), "The embedding model. The default is nomic-embed-text."],
          [c("--model"), "The model that writes answers. The default is llama3."],
          [c("--judge"), "A model that reviews answers. Repeat it to add more. The defaults are mistral and deepseek-r1."],
          [c("--json"), "Print the summary as JSON instead of a table."],
          [c("--cpu"), "A fallback for a Mac on which Ollama can't use the GPU."],
        ]}
      />

      <H2>Read the results</H2>
      <Paragraph>
        Each run gets its own folder with <code>report.html</code>, <code>report.csv</code> and <code>report.json</code>.
      </Paragraph>
      <DocsTable
        headers={["Measure", "Meaning"]}
        rows={[
          ["Precision", "The share of retrieved passages that are relevant."],
          ["Recall", "The share of relevant passages that were retrieved."],
          ["Reciprocal rank", "How near the top the first relevant passage is. First place scores 1."],
          ["NDCG", "How close the ranking is to the best possible order."],
          ["Faithful, relevant, grounded", "The share of answers each reviewing model approved for avoiding contradictions, answering directly and being supported by the passages."],
          ["Disputed cases", "Answers on which the reviewing models disagree."],
        ]}
      />
      <Paragraph>
        The report also shows whether the model said UNKNOWN when it should have: correct refusal, missed refusal, false refusal or
        answered. Answered does not mean the answer is correct.
      </Paragraph>

      <H2>Limits</H2>
      <BulletList
        items={[
          "Reviews are model opinions, not facts. Check disagreements and reference answers yourself.",
          "High recall alone does not mean the answers are correct.",
          "If a run stops early and has no final report, it is incomplete.",
          "Reports include your passages and answers. Use approved data and keep the reports private.",
        ]}
      />
    </>
  );
}
