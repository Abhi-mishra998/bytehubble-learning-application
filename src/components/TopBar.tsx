import { Search, Bell, Rocket } from "lucide-react";
import { LogoGlyph } from "./Logo";

export default function TopBar() {
  return (
    <header className="sticky top-0 z-10 border-b border-brand-line bg-brand-ink/70 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10 h-14 flex items-center gap-4">
        <div className="lg:hidden flex items-center gap-2">
          <LogoGlyph size={24} />
          <span className="font-semibold">
            <span className="grad-text">ByteHubble</span>
          </span>
        </div>
        <div className="hidden md:flex flex-1 max-w-md items-center gap-2 rounded-xl border border-brand-line bg-brand-panel/60 px-3 py-1.5 text-sm text-brand-muted">
          <Search className="w-4 h-4" />
          <input
            className="bg-transparent outline-none flex-1 placeholder:text-brand-muted"
            placeholder="Search paths, courses, agents…"
          />
          <kbd className="hidden md:inline text-[10px] px-1.5 py-0.5 rounded border border-brand-line">
            ⌘K
          </kbd>
        </div>
        <div className="flex-1 md:hidden" />
        <span className="chip">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          ap-south-1
        </span>
        <button
          className="btn-ghost hidden sm:inline-flex"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
        </button>
        <button className="btn-primary">
          <Rocket className="w-4 h-4" />
          Launch demo
        </button>
      </div>
    </header>
  );
}
