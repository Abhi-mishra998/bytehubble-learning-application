import { useEffect, useState } from "react";
import { Bot, FileSearch, Gauge, Play, Shapes, Sparkles, Wrench } from "lucide-react";
import SimulatedBadge from "../components/SimulatedBadge";

type NodeDef = {
  id: string;
  label: string;
  role: string;
  icon: any;
  x: number;
  y: number;
};

const nodes: NodeDef[] = [
  { id: "planner", label: "Planner", role: "Breaks the task into steps", icon: Shapes, x: 80, y: 120 },
  { id: "retriever", label: "Retriever", role: "Fetches grounded context", icon: FileSearch, x: 300, y: 60 },
  { id: "tool", label: "Tool", role: "Calls external API", icon: Wrench, x: 300, y: 180 },
  { id: "critic", label: "Critic", role: "Scores grounding + coverage", icon: Gauge, x: 520, y: 120 },
  { id: "responder", label: "Responder", role: "Streams the final answer", icon: Sparkles, x: 740, y: 120 },
];

const edges: [string, string][] = [
  ["planner", "retriever"],
  ["planner", "tool"],
  ["retriever", "critic"],
  ["tool", "critic"],
  ["critic", "responder"],
];

export default function WorkflowPage() {
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(-1);

  useEffect(() => {
    if (!running) return;
    const order = ["planner", "retriever", "tool", "critic", "responder"];
    let i = 0;
    setStep(0);
    const t = setInterval(() => {
      i += 1;
      if (i >= order.length) {
        clearInterval(t);
        setRunning(false);
        return;
      }
      setStep(i);
    }, 700);
    return () => clearInterval(t);
  }, [running]);

  const activeId = step >= 0 ? ["planner", "retriever", "tool", "critic", "responder"][step] : null;

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Workflow Visualization</h1>
          <p className="text-brand-muted mt-1 max-w-2xl">
            A canonical five-node agentic pipeline. Press <em>Run</em> to animate
            a simulated execution.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SimulatedBadge />
          <button
            className="btn-primary"
            onClick={() => setRunning(true)}
            disabled={running}
            data-testid="workflow-run"
          >
            <Play className="w-4 h-4" />
            {running ? "Running…" : "Run simulated workflow"}
          </button>
        </div>
      </header>

      <div className="card p-4 overflow-x-auto">
        <svg viewBox="0 0 860 260" className="w-full min-w-[720px] h-[260px]">
          <defs>
            <linearGradient id="edgeg" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#22d3ee" />
              <stop offset="1" stopColor="#a78bfa" />
            </linearGradient>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M0 0L10 5L0 10z" fill="#a78bfa" />
            </marker>
          </defs>
          {edges.map(([from, to], i) => {
            const a = nodes.find((n) => n.id === from)!;
            const b = nodes.find((n) => n.id === to)!;
            const activeEdge =
              activeId &&
              ["planner", "retriever", "tool", "critic", "responder"].indexOf(activeId) >=
                ["planner", "retriever", "tool", "critic", "responder"].indexOf(to);
            return (
              <g key={i}>
                <line
                  x1={a.x + 50}
                  y1={a.y}
                  x2={b.x - 50}
                  y2={b.y}
                  stroke="url(#edgeg)"
                  strokeOpacity={activeEdge ? 0.9 : 0.35}
                  strokeWidth={activeEdge ? 2.5 : 1.5}
                  markerEnd="url(#arrow)"
                />
              </g>
            );
          })}
          {nodes.map((n) => {
            const active = activeId === n.id;
            return (
              <g key={n.id} transform={`translate(${n.x - 50}, ${n.y - 32})`}>
                <rect
                  width="100"
                  height="64"
                  rx="14"
                  fill={active ? "rgba(167,139,250,0.18)" : "rgba(17,24,49,0.9)"}
                  stroke={active ? "#a78bfa" : "#223055"}
                  strokeWidth={active ? 1.5 : 1}
                />
                <foreignObject x="10" y="10" width="80" height="44">
                  <div className="h-full flex flex-col items-center justify-center text-[11px] text-white">
                    <n.icon className="w-4 h-4 mb-1 text-violet-200" />
                    <span className="font-medium">{n.label}</span>
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {nodes.map((n, i) => (
          <div
            key={n.id}
            className={`card p-4 transition ${
              activeId === n.id ? "border-brand-violet/60 shadow-glow" : ""
            }`}
          >
            <div className="flex items-center gap-2 text-xs text-brand-muted">
              <Bot className="w-3 h-3" />
              Step {i + 1}
            </div>
            <div className="mt-1 font-medium">{n.label}</div>
            <p className="text-xs text-brand-muted mt-1">{n.role}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
