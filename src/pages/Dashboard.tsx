import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Flame,
  Info,
  TriangleAlert,
  Zap,
} from "lucide-react";
import { accentClasses, activity, paths } from "../data/content";
import SimulatedBadge from "../components/SimulatedBadge";

export default function Dashboard() {
  const completedModules = 7;
  const totalModules = paths.reduce((n, p) => n + p.modules, 0);
  const streak = 5;
  const upNext = paths[0];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden card p-6 lg:p-8">
        <div
          aria-hidden
          className="absolute inset-0 bg-grid-faint opacity-40"
          style={{ backgroundSize: "28px 28px" }}
        />
        <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <div className="chip mb-3">
              <Flame className="w-3 h-3 text-amber-300" />
              {streak} day streak
            </div>
            <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight">
              Welcome back to <span className="grad-text">ByteHubble</span>.
            </h1>
            <p className="mt-2 max-w-xl text-brand-muted">
              Learn how real agentic systems are built, orchestrated and shipped.
              Simulated interactions throughout so you can focus on the concepts.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/learning-paths" className="btn-ghost">
              <BookOpen className="w-4 h-4" />
              Browse paths
            </Link>
            <Link to="/playground" className="btn-primary">
              <Bot className="w-4 h-4" />
              Open Agent Playground
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="relative mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label="Modules complete" value={`${completedModules}/${totalModules}`} />
          <Stat label="Lab time this week" value="2h 40m" />
          <Stat label="Agent runs (sim.)" value="12" />
          <Stat label="Deployments (sim.)" value="3" />
        </div>
      </section>

      {/* Continue + Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold">Continue learning</h2>
            <Link
              to="/learning-paths"
              className="text-xs text-brand-muted hover:text-white inline-flex items-center gap-1"
            >
              All paths <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-4">
            {paths.slice(0, 2).map((p) => (
              <div key={p.id} className="rounded-xl border border-brand-line p-4 card-hover">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-block h-2 w-2 rounded-full bg-gradient-to-br ${accentClasses[p.accent]}`}
                      />
                      <div className="font-medium truncate">{p.title}</div>
                      <span className="chip">{p.level}</span>
                    </div>
                    <div className="mt-1 text-sm text-brand-muted truncate">{p.blurb}</div>
                  </div>
                  <Link to="/courses" className="btn-ghost shrink-0">
                    Resume <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="mt-4">
                  <ProgressBar value={p.progress} accent={p.accent} />
                  <div className="mt-1 text-xs text-brand-muted">
                    {Math.round(p.progress * 100)}% · {p.modules} modules · {p.hours}h
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Recent activity</h2>
          <ul className="space-y-3">
            {activity.map((a, i) => (
              <li key={i} className="flex items-start gap-3">
                <ActivityDot tone={a.tone} />
                <div className="min-w-0">
                  <div className="text-sm">{a.text}</div>
                  <div className="text-xs text-brand-muted">{a.when}</div>
                </div>
              </li>
            ))}
          </ul>
          <div className="hairline my-5" />
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium">Next agent run</div>
              <SimulatedBadge />
            </div>
            <div className="rounded-xl bg-brand-panel2/60 border border-brand-line p-3 text-xs font-mono text-brand-muted">
              <div>&gt; planner.plan("explain hybrid retrieval")</div>
              <div>&gt; retriever.search(k=6) → 1.1s</div>
              <div className="text-emerald-300">&gt; responder.stream() ✓ 240 tokens</div>
            </div>
            <Link to="/playground" className="btn-primary mt-3 w-full justify-center">
              <Zap className="w-4 h-4" />
              Try it now
            </Link>
          </div>
        </aside>
      </section>

      {/* Upcoming teaser */}
      <section className="card p-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold">Up next in your path</h2>
          <span className="chip">{upNext.title}</span>
        </div>
        <p className="text-sm text-brand-muted">
          You're close to finishing "Agent Fundamentals". Lab 3 walks through
          calling an external tool from a planner — the exact pattern you'll
          reuse in the multi-agent path.
        </p>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-brand-line bg-brand-panel2/50 p-4">
      <div className="text-xs text-brand-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold tracking-tight">{value}</div>
    </div>
  );
}

function ProgressBar({
  value,
  accent,
}: {
  value: number;
  accent: keyof typeof accentClasses;
}) {
  return (
    <div className="h-1.5 w-full rounded-full bg-brand-panel2 overflow-hidden">
      <div
        className={`h-full bg-gradient-to-r ${accentClasses[accent]}`}
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}
      />
    </div>
  );
}

function ActivityDot({ tone }: { tone: "info" | "ok" | "warn" }) {
  if (tone === "ok")
    return <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />;
  if (tone === "warn")
    return <TriangleAlert className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />;
  return <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />;
}
