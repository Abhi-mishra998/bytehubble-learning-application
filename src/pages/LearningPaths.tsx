import { Link } from "react-router-dom";
import { ArrowRight, Clock, Layers } from "lucide-react";
import { accentClasses, paths } from "../data/content";

export default function LearningPaths() {
  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Learning Paths</h1>
          <p className="text-brand-muted mt-1 max-w-2xl">
            Curated sequences of lessons and labs. Start anywhere — each path is
            independent and simulates real agent behaviour.
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <button className="btn-ghost">All</button>
          <button className="btn-ghost">In progress</button>
          <button className="btn-ghost">New</button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-5">
        {paths.map((p) => (
          <article
            key={p.id}
            className="card card-hover p-6 flex flex-col gap-5 relative overflow-hidden"
          >
            <div
              aria-hidden
              className={`absolute -top-20 -right-16 w-60 h-60 rounded-full blur-3xl bg-gradient-to-br ${accentClasses[p.accent]} opacity-20`}
            />
            <div className="flex items-center justify-between relative">
              <span className="chip">{p.level}</span>
              <div className="flex items-center gap-3 text-xs text-brand-muted">
                <span className="inline-flex items-center gap-1">
                  <Layers className="w-3 h-3" />
                  {p.modules} modules
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {p.hours}h
                </span>
              </div>
            </div>
            <div className="relative">
              <h2 className="text-xl font-semibold">{p.title}</h2>
              <p className="text-sm text-brand-muted mt-1">{p.blurb}</p>
            </div>
            <div className="relative flex flex-wrap gap-2">
              {p.tags.map((t) => (
                <span key={t} className="chip">#{t}</span>
              ))}
            </div>
            <div className="relative">
              <div className="h-1.5 w-full rounded-full bg-brand-panel2 overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${accentClasses[p.accent]}`}
                  style={{ width: `${Math.round(p.progress * 100)}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-brand-muted">
                <span>{Math.round(p.progress * 100)}% complete</span>
                <Link to="/courses" className="inline-flex items-center gap-1 hover:text-white">
                  Open path <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
