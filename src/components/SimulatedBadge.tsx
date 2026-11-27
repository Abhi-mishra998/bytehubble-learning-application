import { FlaskConical } from "lucide-react";

export default function SimulatedBadge({ label }: { label?: string }) {
  return (
    <span
      data-testid="simulated-badge"
      className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200"
      title="This interaction is simulated for the demo. No real agents or deployments run."
    >
      <FlaskConical className="w-3 h-3" />
      {label ?? "Simulated"}
    </span>
  );
}
