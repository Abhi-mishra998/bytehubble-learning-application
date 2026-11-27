import { useMemo, useState } from "react";
import { CheckCircle2, FlaskConical, PlayCircle, Rocket, X } from "lucide-react";
import { Course, courses, paths } from "../data/content";
import SimulatedBadge from "../components/SimulatedBadge";

export default function Courses() {
  const [active, setActive] = useState<string>(paths[0].id);
  const [open, setOpen] = useState<Course | null>(null);
  const list = useMemo(() => courses.filter((c) => c.pathId === active), [active]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Courses & Modules</h1>
        <p className="text-brand-muted mt-1">
          Pick a path to see its modules. Click a module to preview it.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {paths.map((p) => (
          <button
            key={p.id}
            onClick={() => setActive(p.id)}
            className={`btn ${active === p.id ? "btn-primary" : "btn-ghost"}`}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div className="card divide-y divide-brand-line">
        {list.map((c, i) => (
          <button
            key={c.id}
            onClick={() => setOpen(c)}
            className="w-full text-left flex items-center gap-4 px-5 py-4 hover:bg-brand-panel2/50 transition"
          >
            <div className="w-8 h-8 shrink-0 rounded-lg border border-brand-line flex items-center justify-center text-xs text-brand-muted">
              {String(i + 1).padStart(2, "0")}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{c.title}</div>
              <div className="text-xs text-brand-muted flex items-center gap-2 mt-0.5">
                <span className="capitalize">{c.type}</span>
                <span>·</span>
                <span>{c.minutes} min</span>
              </div>
            </div>
            {c.done ? (
              <span className="chip text-emerald-200 border-emerald-400/30 bg-emerald-400/10">
                <CheckCircle2 className="w-3 h-3" /> Done
              </span>
            ) : (
              <span className="chip">
                <PlayCircle className="w-3 h-3" /> Start
              </span>
            )}
          </button>
        ))}
        {list.length === 0 && (
          <div className="p-6 text-sm text-brand-muted">No modules yet in this path.</div>
        )}
      </div>

      {open && <ModulePreview course={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function ModulePreview({ course, onClose }: { course: Course; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-xl p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-4 right-4 p-1 text-brand-muted hover:text-white"
          onClick={onClose}
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 mb-3">
          <span className="chip capitalize">{course.type}</span>
          <SimulatedBadge label="Preview" />
        </div>
        <h2 className="text-xl font-semibold">{course.title}</h2>
        <p className="mt-2 text-sm text-brand-muted">
          A short preview. In a real deployment, this would load the module
          content, embedded code labs and progress tracking. Here it's a static
          summary so students can focus on the architecture.
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          <li className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-amber-300" />
            Runs in your browser — nothing deploys for real.
          </li>
          <li className="flex items-center gap-2">
            <Rocket className="w-4 h-4 text-violet-300" />
            Estimated {course.minutes} minutes.
          </li>
        </ul>
        <div className="mt-6 flex items-center justify-end gap-2">
          <button className="btn-ghost" onClick={onClose}>
            Close
          </button>
          <button className="btn-primary" onClick={onClose}>
            <PlayCircle className="w-4 h-4" />
            Start module
          </button>
        </div>
      </div>
    </div>
  );
}
