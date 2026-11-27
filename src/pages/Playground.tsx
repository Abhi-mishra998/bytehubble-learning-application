import { useEffect, useRef, useState } from "react";
import { Bot, Send, Square, User, Wrench } from "lucide-react";
import SimulatedBadge from "../components/SimulatedBadge";

type Msg = {
  role: "user" | "agent" | "tool";
  text: string;
  tool?: string;
};

const starters = [
  "Explain hybrid retrieval in one paragraph.",
  "Plan a research workflow with two agents.",
  "What's the difference between ReAct and ReWOO?",
  "Walk me through deploying an agent on AWS Fargate.",
];

function simulateTrace(prompt: string): Msg[] {
  const low = prompt.toLowerCase();
  const topic = low.includes("rag") || low.includes("retriev")
    ? "hybrid retrieval"
    : low.includes("deploy") || low.includes("fargate") || low.includes("aws")
      ? "deploying agents on AWS Fargate"
      : low.includes("react") || low.includes("rewoo")
        ? "ReAct vs ReWOO"
        : low.includes("workflow") || low.includes("plan")
          ? "a two-agent research workflow"
          : "your question";

  return [
    { role: "tool", tool: "planner.plan", text: `goal: ${topic}` },
    {
      role: "tool",
      tool: "retriever.search",
      text: `k=6, index=learning-notes · 1.1s · 6 hits`,
    },
    { role: "tool", tool: "critic.score", text: "grounding: 0.82 · coverage: 0.74" },
    {
      role: "agent",
      text: answerFor(topic),
    },
  ];
}

function answerFor(topic: string): string {
  switch (topic) {
    case "hybrid retrieval":
      return "Hybrid retrieval combines sparse (BM25-style keyword) and dense (embedding) search, then fuses the results — usually with reciprocal rank fusion. BM25 catches rare terms and exact matches; embeddings catch paraphrase and intent. Fusion gives you the robustness of both, which is why it beats either one alone on real corpora.";
    case "deploying agents on AWS Fargate":
      return "Package the agent as a container, push it to ECR, then run it as an ECS Fargate task behind an Application Load Balancer. Fargate removes the EC2 management; the ALB gives you a stable DNS name and health checks. In this demo that's exactly what the AWS Architecture page shows — provisioned via Terraform in ap-south-1.";
    case "ReAct vs ReWOO":
      return "ReAct interleaves thought and action step-by-step, re-planning after every tool call. ReWOO plans the whole sequence of tool calls up front, executes them, then synthesises — fewer LLM round-trips, cheaper, but less adaptive if a step surprises you. ReAct is the default when the environment is noisy; ReWOO shines on predictable pipelines.";
    case "a two-agent research workflow":
      return "One agent plans and critiques, the other retrieves and summarises. The planner emits a short brief, the researcher fetches sources and drafts an answer, the planner scores grounding and asks for a revision if coverage is below threshold. That handoff loop is the core pattern of every multi-agent system.";
    default:
      return "Here's a grounded answer based on the retrieved context. In the real version, this would stream from an LLM backed by your tools. In this demo it's a canned response — but the trace above is the shape of a real agent run.";
  }
}

export default function Playground() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "agent",
      text:
        "Hi — I'm a simulated learning agent. Ask about agents, RAG, or deployment on AWS. I'll show the tool trace alongside my answer.",
    },
  ]);
  const [input, setInput] = useState("");
  const [running, setRunning] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 9e9, behavior: "smooth" });
  }, [messages, running]);

  function send(prompt: string) {
    if (!prompt.trim() || running) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: prompt }]);
    setRunning(true);
    const trace = simulateTrace(prompt);
    let i = 0;
    const tick = () => {
      if (i < trace.length) {
        setMessages((m) => [...m, trace[i]]);
        i += 1;
        setTimeout(tick, 420);
      } else {
        setRunning(false);
      }
    };
    setTimeout(tick, 320);
  }

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Agent Playground</h1>
          <p className="text-brand-muted mt-1 max-w-2xl">
            Send a prompt and watch a simulated agent plan, call tools, and
            answer. The trace is what matters — the content is canned.
          </p>
        </div>
        <SimulatedBadge />
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr,280px] gap-5">
        <div className="card flex flex-col h-[70vh]">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-3">
            {messages.map((m, i) => (
              <Bubble key={i} msg={m} />
            ))}
            {running && (
              <div className="flex items-center gap-2 text-xs text-brand-muted pl-9">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulseGlow" />
                agent is thinking…
              </div>
            )}
          </div>
          <div className="border-t border-brand-line p-3">
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <input
                data-testid="playground-input"
                className="flex-1 rounded-xl border border-brand-line bg-brand-panel2/60 px-4 py-2.5 text-sm outline-none focus:border-brand-violet"
                placeholder="Ask something agentic…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={running}
              />
              <button
                type="submit"
                className="btn-primary"
                disabled={running || !input.trim()}
                data-testid="playground-send"
              >
                {running ? (
                  <>
                    <Square className="w-4 h-4" /> Running
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Send
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <aside className="card p-5 space-y-3">
          <div className="text-sm font-semibold">Try a prompt</div>
          <div className="space-y-2">
            {starters.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                disabled={running}
                className="w-full text-left text-sm rounded-xl border border-brand-line bg-brand-panel2/40 px-3 py-2 hover:border-brand-violet/60 transition disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Bubble({ msg }: { msg: Msg }) {
  if (msg.role === "tool") {
    return (
      <div className="flex items-start gap-3 text-xs">
        <div className="w-6 h-6 rounded-md border border-brand-line bg-brand-panel2/60 flex items-center justify-center shrink-0">
          <Wrench className="w-3 h-3 text-violet-300" />
        </div>
        <div className="rounded-lg border border-brand-line bg-brand-panel2/40 px-3 py-1.5 font-mono text-brand-muted">
          <span className="text-brand-text">{msg.tool}</span> · {msg.text}
        </div>
      </div>
    );
  }
  const isUser = msg.role === "user";
  return (
    <div className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`w-7 h-7 shrink-0 rounded-full border flex items-center justify-center ${isUser ? "border-cyan-400/40 bg-cyan-400/10" : "border-violet-400/40 bg-violet-400/10"}`}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5 text-cyan-200" />
        ) : (
          <Bot className="w-3.5 h-3.5 text-violet-200" />
        )}
      </div>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? "bg-brand-grad text-brand-ink"
            : "bg-brand-panel2/60 border border-brand-line"
        }`}
      >
        {msg.text}
      </div>
    </div>
  );
}
