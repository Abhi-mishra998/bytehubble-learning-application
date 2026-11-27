# AGENT.md — Operating Rules

> Permanent project instructions. Every agent reads this first.

## 1. What + why

**Name:** `bytehubble-ai-learning` (displayed "ByteHubble AI Learning").
Educational demo of how a static SPA is containerized and shipped to AWS
`ap-south-1` via Terraform. Real cloud deployment, not a complete application.

## 2. Scope

**In:** Vite+React+TS+Tailwind SPA; nginx-unprivileged container on :8080 with
`/healthz`; Terraform `00-bootstrap` (S3 state, ECR, OIDC role) + `10-app`
(VPC/ALB/ECS/CW logs); GitHub Actions CI + deploy via **OIDC only** (no
long-lived keys).

**Out:** Real LLMs, agent orchestration, RAG, auth, DBs, queues. EKS, EC2
launch type, NAT, RDS, Redis, Route 53 custom domain, ACM/HTTPS, WAF,
CloudFront, Container Insights — all rejected without further discussion.

## 3. Phase gates (hard)

- **Phase 1** → Phase 2 only after CI is green AND the user says ACCEPTED.
- **Phase 2** apply only after `terraform plan` is shown and the user approves
  the cost table.

## 4. ap-south-1 mandate

All regional resources in `ap-south-1`. Enforced by a `validation` block on
`var.aws_region` in every stack.

## 5. No local execution

No `npm`, `docker`, `terraform` on the user's Mac. Build + runtime + Terraform
run only in **GitHub Actions** or **AWS CloudShell**. Source inspection is not
a runtime test.

## 6. Evidence protocol

Every claim labelled **VERIFIED / DECISION / ASSUMPTION / OPEN QUESTION**.
PASSED tests need real command + real stdout + timestamp in `TEST_RESULTS.md`.
Failed tests never silently skipped. No invented evidence. No pricing recalled
from memory — always looked up and cited with URL+timestamp.

## 7. Independent testing agent

`Implement → Test → Evaluate → Fix → Re-test → Accept`. Implementation agent
never marks its own work PASSED.

## 8. Baseline + key decisions

| | Choice | Reason |
|---|---|---|
| Frontend | Vite + React + TS + Tailwind | Smallest polished stack |
| Container | `nginxinc/nginx-unprivileged:alpine`, :8080, non-root UID 101 | Hardened SPA host, no privileged port |
| Compute | ECS Fargate 0.25 vCPU / 0.5 GB, 1 task | Smallest billable |
| Ingress | ALB :80, AWS DNS, no custom domain | Brief allows it |
| Network | 1 VPC, 2 public subnets, IGW, **no NAT** | NAT = \$0.045/h; task in public subnet instead, task SG restricted to ALB SG |
| Security | ALB SG :80 open; task SG :8080 **only** from ALB SG | Least privilege |
| Logs | CW Logs 7d, Container Insights **off** | Cost |
| IaC | Terraform ≥1.10, aws ~> 6.0, 2 root stacks | Decouple hourly from one-time |
| State | S3 encrypted, `use_lockfile = true` | Native lock, no DynamoDB |
| CI/CD | GitHub Actions + **OIDC** | No long-lived keys |

## 9. Non-negotiables

1. Think before building.
2. No guessing architecture, pricing, or API behaviour.
3. No overengineering. No Agentic AI backend.
4. No local app testing.
5. Phase 1 before Phase 2.
6. All regional AWS resources in `ap-south-1`.
7. All infra via Terraform. No console clicks, no ad-hoc CLI resource creation.
8. Show `terraform plan` before every `apply`.
9. Real deployment, never simulated reports.
10. Independent testing agent in the loop.
11. Never claim pass without real output.
12. No paid resources without cost presented and approval.
13. No credentials in code, state, logs, docs.
14. Documentation current as decisions evolve.
15. Stop and ask only when a blocking decision needs user input.
