export type Path = {
  id: string;
  title: string;
  blurb: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  hours: number;
  modules: number;
  progress: number; // 0..1
  tags: string[];
  accent: "cyan" | "violet" | "pink" | "emerald";
};

export const paths: Path[] = [
  {
    id: "agent-fundamentals",
    title: "Agent Fundamentals",
    blurb:
      "Planners, tools, memory and reflection — the moving parts of any modern agent.",
    level: "Beginner",
    hours: 6,
    modules: 7,
    progress: 0.45,
    tags: ["ReAct", "tools", "memory"],
    accent: "cyan",
  },
  {
    id: "multi-agent",
    title: "Multi-Agent Workflows",
    blurb:
      "Orchestrate specialised agents — planners, retrievers, critics — into reliable pipelines.",
    level: "Intermediate",
    hours: 9,
    modules: 10,
    progress: 0.2,
    tags: ["orchestration", "critique", "handoffs"],
    accent: "violet",
  },
  {
    id: "rag-essentials",
    title: "RAG Essentials",
    blurb:
      "Chunking, embeddings, hybrid retrieval and evaluation — grounded answers that hold up.",
    level: "Intermediate",
    hours: 7,
    modules: 8,
    progress: 0.6,
    tags: ["embeddings", "hybrid", "eval"],
    accent: "pink",
  },
  {
    id: "deploy-aws",
    title: "Deploying Agents on AWS",
    blurb:
      "From a container to a running service — ECR, Fargate, ALB, Terraform, CI/CD.",
    level: "Advanced",
    hours: 5,
    modules: 6,
    progress: 0.1,
    tags: ["Fargate", "Terraform", "CI/CD"],
    accent: "emerald",
  },
];

export type Course = {
  id: string;
  pathId: string;
  title: string;
  minutes: number;
  type: "lesson" | "lab" | "project";
  done: boolean;
};

export const courses: Course[] = [
  {
    id: "af-01",
    pathId: "agent-fundamentals",
    title: "What is an agent, really?",
    minutes: 12,
    type: "lesson",
    done: true,
  },
  {
    id: "af-02",
    pathId: "agent-fundamentals",
    title: "Tools: the agent's hands",
    minutes: 18,
    type: "lesson",
    done: true,
  },
  {
    id: "af-03",
    pathId: "agent-fundamentals",
    title: "Lab: build a weather agent",
    minutes: 35,
    type: "lab",
    done: false,
  },
  {
    id: "ma-01",
    pathId: "multi-agent",
    title: "Planner / executor / critic",
    minutes: 22,
    type: "lesson",
    done: true,
  },
  {
    id: "ma-02",
    pathId: "multi-agent",
    title: "Lab: a two-agent research bot",
    minutes: 45,
    type: "lab",
    done: false,
  },
  {
    id: "rag-01",
    pathId: "rag-essentials",
    title: "Chunking that actually works",
    minutes: 16,
    type: "lesson",
    done: true,
  },
  {
    id: "rag-02",
    pathId: "rag-essentials",
    title: "Lab: hybrid retrieval over 10k docs",
    minutes: 40,
    type: "lab",
    done: false,
  },
  {
    id: "dep-01",
    pathId: "deploy-aws",
    title: "ECR → Fargate → ALB in 15 minutes",
    minutes: 25,
    type: "project",
    done: false,
  },
  {
    id: "dep-02",
    pathId: "deploy-aws",
    title: "Terraform for a one-container service",
    minutes: 30,
    type: "project",
    done: false,
  },
];

export const activity: {
  when: string;
  text: string;
  tone: "info" | "ok" | "warn";
}[] = [
  { when: "2m ago", text: "Lab complete: 'Tools: the agent's hands'", tone: "ok" },
  { when: "18m ago", text: "Simulated agent run: 3 tool calls, 1.2s", tone: "info" },
  { when: "1h ago", text: "New path available: Deploying Agents on AWS", tone: "info" },
  { when: "3h ago", text: "Workflow 'research-bot' flagged slow retrieval", tone: "warn" },
];

export const accentClasses: Record<Path["accent"], string> = {
  cyan: "from-cyan-400/80 to-cyan-500/40 text-cyan-200",
  violet: "from-violet-400/80 to-violet-500/40 text-violet-200",
  pink: "from-pink-400/80 to-pink-500/40 text-pink-200",
  emerald: "from-emerald-400/80 to-emerald-500/40 text-emerald-200",
};
