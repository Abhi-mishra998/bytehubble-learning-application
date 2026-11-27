import { useState } from "react";
import { Boxes, Cloud, Container, Github, HeartPulse, Network, ScrollText, Server, Shield } from "lucide-react";

type Node = {
  id: string;
  label: string;
  icon: any;
  x: number;
  y: number;
  blurb: string;
  detail: string;
};

const nodes: Node[] = [
  { id: "gh", label: "GitHub Actions", icon: Github, x: 80, y: 60, blurb: "CI/CD · OIDC", detail: "Builds the container image on every push, authenticates to AWS via GitHub OIDC (no long-lived keys), pushes the image to ECR, then runs Terraform. Workflow lives in .github/workflows/." },
  { id: "ecr", label: "Amazon ECR", icon: Container, x: 320, y: 60, blurb: "Private image store", detail: "Holds the bytehubble-ai-learning image tagged with the git SHA. ECS pulls from here. Lives in ap-south-1." },
  { id: "alb", label: "Application LB", icon: Network, x: 560, y: 60, blurb: "Public HTTP :80", detail: "Internet-facing ALB across two AZs. Routes traffic to the ECS task on :8080. Health checks hit /healthz. AWS-generated DNS; no custom domain." },
  { id: "ecs", label: "ECS Fargate", icon: Server, x: 560, y: 180, blurb: "0.25 vCPU · 0.5 GB", detail: "One Fargate task (awsvpc) in a public subnet with assign_public_ip = true. Runs nginx-unprivileged on :8080 serving the static Vite build. Non-root user." },
  { id: "sg", label: "Security Group", icon: Shield, x: 320, y: 180, blurb: "Least privilege", detail: "Task SG accepts :8080 only from the ALB SG. ALB SG accepts :80 from the internet. No other ingress." },
  { id: "logs", label: "CloudWatch Logs", icon: ScrollText, x: 80, y: 180, blurb: "7-day retention", detail: "Nginx access + error lines stream here. Container Insights is OFF to keep costs down." },
  { id: "vpc", label: "VPC · 2 AZs", icon: Cloud, x: 320, y: 300, blurb: "No NAT · IGW only", detail: "One VPC with two public subnets across two AZs and an Internet Gateway. No NAT Gateway — a deliberate cost decision; the task lives in a public subnet instead." },
  { id: "hc", label: "Health Checks", icon: HeartPulse, x: 560, y: 300, blurb: "GET /healthz → 200", detail: "The container and the ALB target group both use GET /healthz. A single contract keeps Phase 1 and Phase 2 aligned." },
  { id: "tf", label: "Terraform", icon: Boxes, x: 80, y: 300, blurb: "2 root stacks", detail: "00-bootstrap provisions state (S3 with native locking), ECR and the OIDC role. 10-app provisions VPC, ALB, ECS, log group. required_version >= 1.10, provider aws ~> 6.0." },
];

const edges: [string, string][] = [
  ["gh", "ecr"],
  ["ecr", "ecs"],
  ["alb", "ecs"],
  ["ecs", "logs"],
  ["ecs", "sg"],
  ["alb", "sg"],
  ["ecs", "hc"],
  ["vpc", "ecs"],
  ["tf", "vpc"],
];

export default function Architecture() {
  const [active, setActive] = useState<Node>(nodes[2]);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">AWS Architecture</h1>
        <p className="text-brand-muted mt-1 max-w-2xl">
          The actual topology provisioned in <code className="text-brand-text">ap-south-1</code>.
          Click a node to read why it's here.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr,340px] gap-5">
        <div className="card p-3 overflow-x-auto">
          <svg viewBox="0 0 700 380" className="w-full min-w-[640px] h-[380px]">
            <defs>
              <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#22d3ee" />
                <stop offset="1" stopColor="#a78bfa" />
              </linearGradient>
            </defs>
            {edges.map(([a, b], i) => {
              const na = nodes.find((n) => n.id === a)!;
              const nb = nodes.find((n) => n.id === b)!;
              return (
                <line
                  key={i}
                  x1={na.x}
                  y1={na.y}
                  x2={nb.x}
                  y2={nb.y}
                  stroke="url(#ag)"
                  strokeOpacity="0.35"
                  strokeWidth="1.5"
                />
              );
            })}
            {nodes.map((n) => {
              const isActive = n.id === active.id;
              return (
                <g
                  key={n.id}
                  transform={`translate(${n.x - 60}, ${n.y - 28})`}
                  className="cursor-pointer"
                  onClick={() => setActive(n)}
                >
                  <rect
                    width="120"
                    height="56"
                    rx="12"
                    fill={isActive ? "rgba(167,139,250,0.18)" : "rgba(17,24,49,0.9)"}
                    stroke={isActive ? "#a78bfa" : "#223055"}
                  />
                  <foreignObject x="8" y="6" width="104" height="44">
                    <div className="h-full flex items-center gap-2 text-white">
                      <n.icon className="w-4 h-4 text-violet-200 shrink-0" />
                      <div className="leading-tight min-w-0">
                        <div className="text-[11px] font-medium truncate">{n.label}</div>
                        <div className="text-[10px] text-brand-muted truncate">{n.blurb}</div>
                      </div>
                    </div>
                  </foreignObject>
                </g>
              );
            })}
          </svg>
        </div>

        <aside className="card p-5">
          <div className="flex items-center gap-2 mb-2">
            <active.icon className="w-4 h-4 text-violet-200" />
            <h2 className="text-lg font-semibold">{active.label}</h2>
          </div>
          <div className="chip mb-3">{active.blurb}</div>
          <p className="text-sm text-brand-muted leading-relaxed">{active.detail}</p>
          <div className="hairline my-5" />
          <ul className="text-xs text-brand-muted space-y-1">
            <li>· Region: <span className="text-brand-text">ap-south-1</span></li>
            <li>· Managed by: Terraform (two root stacks)</li>
            <li>· Cost model: see COST.md in the repo</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
