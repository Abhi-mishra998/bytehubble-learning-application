import { useEffect, useState } from "react";
import { CheckCircle2, CircleDashed, Clock, Container, GitCommit, Rocket, ScrollText, Server } from "lucide-react";
import SimulatedBadge from "../components/SimulatedBadge";

type Phase = { id: string; label: string; detail: string };

const phases: Phase[] = [
  { id: "build", label: "Build image", detail: "docker build → multi-stage, non-root nginx :8080" },
  { id: "push", label: "Push to ECR", detail: "bytehubble-ai-learning:${SHA} → ap-south-1" },
  { id: "plan", label: "Terraform plan", detail: "Review diff, 0 destructive changes" },
  { id: "apply", label: "Terraform apply (10-app)", detail: "ECS service rolls new task definition" },
  { id: "health", label: "Health check", detail: "ALB target healthy on /healthz" },
];

export default function DeploymentStatus() {
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    let i = 0;
    setStep(0);
    const t = setInterval(() => {
      i += 1;
      if (i >= phases.length) {
        clearInterval(t);
        setRunning(false);
        return;
      }
      setStep(i);
    }, 800);
    return () => clearInterval(t);
  }, [running]);

  const sparks = useSparkline();

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Deployment Status</h1>
          <p className="text-brand-muted mt-1 max-w-2xl">
            A simulated view of what a real deploy of this site to ap-south-1
            looks like — same shape as the actual pipeline, no real changes
            happen here.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SimulatedBadge />
          <button
            className="btn-primary"
            onClick={() => setRunning(true)}
            disabled={running}
            data-testid="deploy-run"
          >
            <Rocket className="w-4 h-4" />
            {running ? "Deploying…" : "Simulate deploy"}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <MetricCard
          label="Last deploy"
          value="3c9f2a1"
          sub="main · 2m ago"
          icon={GitCommit}
        />
        <MetricCard
          label="Container health"
          value="Healthy"
          sub="2/2 targets · ALB"
          icon={Server}
          tone="ok"
        />
        <MetricCard
          label="Image"
          value="ECR :3c9f2a1"
          sub="ap-south-1"
          icon={Container}
        />
      </div>

      <section className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">Pipeline</h2>
          <span className="chip">
            <Clock className="w-3 h-3" />
            ~1m 40s total
          </span>
        </div>
        <ol className="relative space-y-4">
          {phases.map((p, i) => {
            const done = i < step || (!running && step === phases.length - 1 && i <= step);
            const active = running && i === step;
            return (
              <li key={p.id} className="flex items-start gap-3">
                <div className="mt-0.5">
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                  ) : active ? (
                    <CircleDashed className="w-5 h-5 text-cyan-300 animate-spin" />
                  ) : (
                    <CircleDashed className="w-5 h-5 text-brand-muted/60" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium">{p.label}</div>
                    {active && <span className="text-xs text-cyan-300">running…</span>}
                    {done && <span className="text-xs text-emerald-300">done</span>}
                  </div>
                  <div className="text-xs text-brand-muted mt-0.5">{p.detail}</div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Request volume</h2>
            <SimulatedBadge />
          </div>
          <Sparkline values={sparks} />
          <div className="mt-3 text-xs text-brand-muted">last 30 minutes · simulated</div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Recent logs</h2>
            <ScrollText className="w-4 h-4 text-brand-muted" />
          </div>
          <pre className="text-xs font-mono text-brand-muted bg-brand-panel2/60 border border-brand-line rounded-xl p-3 overflow-x-auto leading-relaxed">
{`[nginx] 10.0.1.14 "GET /healthz" 200 42
[nginx] 10.0.1.14 "GET /" 200 2.3kb
[ecs]  task bytehubble-abc123 steady-state reached
[ecs]  deployment ECS-DEP/12 completed
[alb]  target 10.0.3.22:8080 → healthy`}
          </pre>
        </div>
      </section>
    </div>
  );
}

function useSparkline() {
  const [data, setData] = useState<number[]>(() =>
    Array.from({ length: 30 }, () => 20 + Math.round(Math.random() * 60)),
  );
  useEffect(() => {
    const t = setInterval(() => {
      setData((d) => [...d.slice(1), 20 + Math.round(Math.random() * 60)]);
    }, 2500);
    return () => clearInterval(t);
  }, []);
  return data;
}

function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values);
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 600;
      const y = 120 - (v / max) * 110;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 600 120" className="w-full h-28">
      <defs>
        <linearGradient id="sp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#22d3ee" stopOpacity="0.5" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline fill="none" stroke="#22d3ee" strokeWidth="2" points={points} />
      <polygon
        fill="url(#sp)"
        points={`0,120 ${points} 600,120`}
      />
    </svg>
  );
}

function MetricCard({
  label,
  value,
  sub,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  icon: any;
  tone?: "ok";
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div className="text-xs text-brand-muted">{label}</div>
        <Icon
          className={`w-4 h-4 ${tone === "ok" ? "text-emerald-300" : "text-violet-200"}`}
        />
      </div>
      <div className="mt-1 text-xl font-semibold tracking-tight">{value}</div>
      <div className="text-xs text-brand-muted mt-0.5">{sub}</div>
    </div>
  );
}
