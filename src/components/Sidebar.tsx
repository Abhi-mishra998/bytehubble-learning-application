import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Route,
  GraduationCap,
  Bot,
  Workflow,
  Cloud,
  Activity,
} from "lucide-react";
import { LogoLockup } from "./Logo";

const items = [
  { to: "/", end: true, label: "Dashboard", icon: LayoutDashboard },
  { to: "/learning-paths", label: "Learning Paths", icon: Route },
  { to: "/courses", label: "Courses", icon: GraduationCap },
  { to: "/playground", label: "Agent Playground", icon: Bot },
  { to: "/workflow", label: "Workflow", icon: Workflow },
  { to: "/architecture", label: "AWS Architecture", icon: Cloud },
  { to: "/deployment", label: "Deployment", icon: Activity },
];

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-brand-line bg-brand-panel/40 backdrop-blur-xl">
      <div className="px-5 py-5 border-b border-brand-line">
        <LogoLockup />
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {items.map(({ to, end, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition",
                isActive
                  ? "bg-brand-panel2 text-white border border-brand-line shadow-glow"
                  : "text-brand-muted hover:text-white hover:bg-brand-panel2/50",
              ].join(" ")
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-brand-line">
        <div className="card p-3 text-xs text-brand-muted">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulseGlow" />
            <span className="text-brand-text font-medium">Demo mode</span>
          </div>
          All agentic interactions are simulated for teaching.
        </div>
      </div>
    </aside>
  );
}
