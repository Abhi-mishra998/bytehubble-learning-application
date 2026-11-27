<div align="center">

<img src="https://img.shields.io/badge/ByteHubble-AI%20Learning-22d3ee?style=for-the-badge&labelColor=0b1020&color=a78bfa" alt="ByteHubble AI Learning" />

### An Agentic AI Learning Platform demo — containerized, deployed to AWS Mumbai via Terraform.

[![CI](https://img.shields.io/github/actions/workflow/status/Abhi-mishra998/bytehubble-learning-application/ci.yml?branch=main&label=CI&logo=github&style=flat-square)](https://github.com/Abhi-mishra998/bytehubble-learning-application/actions/workflows/ci.yml)
[![Deploy](https://img.shields.io/github/actions/workflow/status/Abhi-mishra998/bytehubble-learning-application/deploy.yml?branch=main&label=Deploy&logo=amazonaws&style=flat-square)](https://github.com/Abhi-mishra998/bytehubble-learning-application/actions/workflows/deploy.yml)
[![Region](https://img.shields.io/badge/region-ap--south--1-orange?style=flat-square&logo=amazonaws)](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/)
[![IaC](https://img.shields.io/badge/IaC-Terraform%201.10-623CE4?style=flat-square&logo=terraform)](https://www.terraform.io/)
[![Container](https://img.shields.io/badge/container-nginx%20unprivileged-009639?style=flat-square&logo=nginx&logoColor=white)](https://hub.docker.com/r/nginxinc/nginx-unprivileged)
[![License](https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square)](#-license)

**🌐 Live:** http://bytehubble-ai-learning-alb-942127523.ap-south-1.elb.amazonaws.com

</div>

---

## 📖 Table of Contents

- [✨ Overview](#-overview)
- [🏗️ Architecture](#%EF%B8%8F-architecture)
- [🧰 Tech Stack](#-tech-stack)
- [📁 Project Structure](#-project-structure)
- [🚀 Quick Start](#-quick-start)
- [🔐 How Deploys Work (OIDC, no keys)](#-how-deploys-work-oidc-no-keys)
- [✅ Verifying the Live Site](#-verifying-the-live-site)
- [💰 Cost & Teardown](#-cost--teardown)
- [📚 Documentation](#-documentation)
- [🪪 License](#-license)

---

## ✨ Overview

**ByteHubble AI Learning** is a polished educational demo that shows **how a
modern frontend is containerized and shipped to real AWS infrastructure** —
nothing more, nothing less.

> All agent / workflow / deployment interactions in the UI are **clearly
> labelled as simulated**. The site does not call an LLM, run real agents,
> or deploy real infra from the UI.
>
> The real learning happens in **how the site is deployed**: containers,
> IAM, OIDC, load balancers, Terraform, CI/CD.

### 🎯 What this project proves

| | |
|---|---|
| 🧱 **Container-first** | Static SPA served by unprivileged `nginx` on port 8080, `GET /healthz → 200`. |
| ☁️ **Real AWS** | ECS Fargate + ALB + CloudWatch in `ap-south-1`, provisioned by Terraform. |
| 🔐 **Zero AWS keys** | GitHub Actions authenticates via **OIDC** role assumption. |
| 🧾 **All in code** | Infrastructure, build, deploy and docs live in git. No console clicks. |
| 💸 **Cost-aware** | No NAT Gateway, no EKS, no RDS, no WAF — every choice is documented. |

---

## 🏗️ Architecture

<div align="center">

```
┌────────┐   push to main   ┌─────────────────────┐
│  Dev   │─────────────────▶│   GitHub Actions    │
│        │                   │  (CI + Deploy)      │
└────────┘                   └──────────┬──────────┘
                                        │ 1. Build image
                                        │ 2. AssumeRole via OIDC
                                        │ 3. Push to ECR
                                        │ 4. terraform apply (10-app)
                                        ▼
       ┌──────────────────── AWS · ap-south-1 ────────────────────┐
       │                                                          │
       │  ┌─────────┐    pull    ┌─────────────────────┐          │
       │  │   ECR   │◀───────────│   ECS Fargate task  │          │
       │  │  image  │            │   nginx :8080       │          │
       │  │  store  │            │   non-root          │          │
       │  └─────────┘            └──────────┬──────────┘          │
       │                                     │                    │
       │                                     │ :8080              │
       │                                     ▼                    │
       │                       ┌─────────────────────────┐        │
Internet ──── HTTP :80 ──────▶ │  Application LB (2 AZs) │        │
                               │  HTTP :80 → :8080       │        │
       │                       └──────────┬──────────────┘        │
       │                                   │                      │
       │                                   ▼                      │
       │                       ┌─────────────────────────┐        │
       │                       │  CloudWatch Logs (7d)   │        │
       │                       └─────────────────────────┘        │
       └──────────────────────────────────────────────────────────┘
```

</div>

**Key design choices** (full rationale in [`TEACHING.md`](./TEACHING.md)):

- 🛜 **Public subnets + `assign_public_ip`** — no NAT Gateway cost. Task is still unreachable from the internet (Task SG only accepts from ALB SG).
- 🚦 **ALB over API Gateway / CloudFront** — stable DNS, HTTP health checks on `/healthz`.
- 🧠 **ECS Fargate over EKS/EC2** — no node to size, no cluster to patch.
- 🔒 **Two SGs** — ALB SG open to `:80`; task SG allows `:8080` from the ALB SG only (security-group-as-source pattern).
- 🗄️ **Two Terraform root stacks** — `00-bootstrap` (long-lived: state bucket, ECR, OIDC) + `10-app` (hourly-billed: VPC, ALB, ECS).

---

## 🧰 Tech Stack

### Frontend

![React](https://img.shields.io/badge/React%2018-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript%205-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite%205-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind%203-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![React Router](https://img.shields.io/badge/React%20Router%206-CA4245?style=flat-square&logo=reactrouter&logoColor=white)
![Lucide](https://img.shields.io/badge/lucide--react-F97316?style=flat-square)

### Container

![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![Buildx](https://img.shields.io/badge/Docker%20Buildx-0DB7ED?style=flat-square&logo=docker&logoColor=white)
![nginx](https://img.shields.io/badge/nginx--unprivileged%20alpine-009639?style=flat-square&logo=nginx&logoColor=white)

### Infrastructure & Cloud

![Terraform](https://img.shields.io/badge/Terraform%201.10-623CE4?style=flat-square&logo=terraform&logoColor=white)
![AWS](https://img.shields.io/badge/AWS%20provider%20~%3E%206.0-FF9900?style=flat-square&logo=amazonaws&logoColor=white)
![ECR](https://img.shields.io/badge/Amazon%20ECR-FF9900?style=flat-square&logo=amazonaws&logoColor=white)
![ECS](https://img.shields.io/badge/ECS%20Fargate-FF9900?style=flat-square&logo=amazonaws&logoColor=white)
![ALB](https://img.shields.io/badge/Application%20LB-FF9900?style=flat-square&logo=amazonaws&logoColor=white)
![VPC](https://img.shields.io/badge/Amazon%20VPC-FF9900?style=flat-square&logo=amazonaws&logoColor=white)
![CloudWatch](https://img.shields.io/badge/CloudWatch%20Logs-FF9900?style=flat-square&logo=amazonaws&logoColor=white)
![IAM](https://img.shields.io/badge/IAM%20%2B%20OIDC-FF9900?style=flat-square&logo=amazonaws&logoColor=white)
![S3](https://img.shields.io/badge/S3%20%28tfstate%29-569A31?style=flat-square&logo=amazons3&logoColor=white)

### Automation

![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)
![GitHub OIDC](https://img.shields.io/badge/GitHub%20OIDC-181717?style=flat-square&logo=github&logoColor=white)

---

## 📁 Project Structure

```
end-end-application/
├── 📄 AGENT.md                 Operating rules & engineering decisions
├── 📄 README.md                You are here
├── 📄 SETUP.md                 End-to-end runbook (apply, verify, teardown)
├── 📄 TEACHING.md              Student-friendly deep dive — every piece explained
│
├── 🖥️  src/                     React SPA
│   ├── main.tsx                Router + app mount
│   ├── App.tsx                 Layout shell (Sidebar + TopBar)
│   ├── index.css               Tailwind + custom tokens
│   ├── components/             Shared UI (Logo, Sidebar, TopBar, SimulatedBadge)
│   ├── data/content.ts         Demo data (paths, courses, activity)
│   └── pages/                  7 routes — Dashboard, Paths, Courses,
│                               Playground, Workflow, Architecture, Deployment
│
├── 🐳 Dockerfile               Multi-stage: node:20-alpine → nginx-unprivileged
├── 🐳 nginx.conf               :8080, /healthz, SPA fallback, logs to stdout
│
├── ⚙️  .github/workflows/
│   ├── ci.yml                  Build + container + /healthz smoke (every push/PR)
│   └── deploy.yml              OIDC → ECR push → terraform apply → smoke (main)
│
└── 🏗️  infra/terraform/
    ├── 00-bootstrap/           ONE-TIME: S3 tfstate, ECR, GitHub OIDC role
    │   ├── versions.tf · variables.tf · main.tf · outputs.tf
    │   └── terraform.tfvars.example
    └── 10-app/                 HOURLY: VPC, 2 public subnets, IGW, SGs,
        │                       ALB + TG + listener, ECS cluster/task/service,
        │                       CloudWatch log group
        ├── versions.tf · variables.tf · main.tf · outputs.tf
        └── terraform.tfvars.example
```

---

## 🚀 Quick Start

> **No local Mac execution** — all build and deploy work happens in **GitHub
> Actions** or **AWS CloudShell**. See [`SETUP.md`](./SETUP.md) for the
> annotated runbook; the short version is below.

### 1️⃣ One-time bootstrap (AWS CloudShell · `ap-south-1`)

```bash
git clone https://github.com/Abhi-mishra998/bytehubble-learning-application.git
cd bytehubble-learning-application/infra/terraform/00-bootstrap
terraform init
terraform plan -out tfplan
terraform apply tfplan
terraform output
```

Keep the output values: `state_bucket_name`, `ecr_repository_url`, `deploy_role_arn`.

### 2️⃣ Set three GitHub repo **Variables** (not Secrets)

`Settings → Secrets and variables → Actions → Variables`:

| Name | Value |
|---|---|
| `AWS_DEPLOY_ROLE_ARN` | `deploy_role_arn` from step 1 |
| `TF_STATE_BUCKET` | `state_bucket_name` from step 1 |
| `PROJECT_OWNER` | your name / team tag value |

### 3️⃣ Ship

Push anything to `main` — or trigger **Actions → deploy → Run workflow**.
The pipeline builds the image, pushes to ECR, applies `10-app`, and prints
the ALB URL.

---

## 🔐 How Deploys Work (OIDC, no keys)

```
GitHub Actions ──signed token──▶ AWS STS ──short-lived creds──▶ AWS APIs
                      │
                      ├─ trust policy on the role requires:
                      │   • aud = sts.amazonaws.com
                      │   • sub LIKE repo:Abhi-mishra998/bytehubble-learning-application:*
                      │   • sub LIKE repo:Abhi-mishra998@*/bytehubble-learning-application@*:*
                      │
                      └─ no `AKIA...` keys stored anywhere, ever.
```

Both GitHub OIDC sub formats are accepted — the classic one and the newer
**id-pinned** one GitHub rolled out (prevents repo-rename impersonation).

---

## ✅ Verifying the Live Site

After deploy, in CloudShell:

```bash
ALB="bytehubble-ai-learning-alb-942127523.ap-south-1.elb.amazonaws.com"

curl -I  http://$ALB/                       # expect: HTTP 200
curl -fs http://$ALB/healthz ; echo         # expect: {"status":"ok","app":"bytehubble-ai-learning"}
curl -s -o /dev/null -w "%{http_code}\n" http://$ALB/learning-paths   # expect: 200 (SPA fallback)

TG=$(aws elbv2 describe-target-groups --region ap-south-1 \
       --names bytehubble-ai-learning-tg --query 'TargetGroups[0].TargetGroupArn' --output text)
aws elbv2 describe-target-health --region ap-south-1 --target-group-arn "$TG" \
  --query 'TargetHealthDescriptions[].TargetHealth.State'              # expect: ["healthy"]

aws logs tail /ecs/bytehubble-ai-learning --region ap-south-1 --since 5m --format short
```

Full E2E checklist lives in [`SETUP.md`](./SETUP.md#4-end-to-end-verification).

---

## 💰 Cost & Teardown

- Hourly resources: **ALB · Fargate task · Public IPv4 addresses**.
- Deliberately avoided: **NAT Gateway, EKS, RDS, WAF, CloudFront, Container Insights**.
- Rates are looked up from AWS pricing pages at pre-flight — **not** recalled from memory.

**Stop all hourly charges in one command:**

```bash
cd ~/bytehubble-learning-application/infra/terraform/10-app
terraform destroy -var image_uri=any -var owner=any
```

After `10-app` is destroyed, resting cost is ECR storage + S3 state (≈ cents/month).
Full teardown procedure in [`SETUP.md §7`](./SETUP.md#7-teardown-stop-the-hourly-charges).

---

## 📚 Documentation

| File | Audience | Purpose |
|---|---|---|
| 📄 [`README.md`](./README.md) | Anyone landing on GitHub | What it is, quick start, badges |
| 📄 [`AGENT.md`](./AGENT.md) | Any agent/dev working on this repo | Operating rules, scope, decisions |
| 📄 [`SETUP.md`](./SETUP.md) | Operators | Copy-paste runbook: apply, verify, change, teardown |
| 📄 [`TEACHING.md`](./TEACHING.md) | Students / trainers | Deep dive: every folder, every AWS service, lesson plan, exercises |

---

## 🪪 License

MIT — use it, teach with it, break it, improve it.

---

<div align="center">

Built with intentionally boring choices so the cloud is the star.
<br/>
<sub>🇮🇳 Mumbai · ap-south-1</sub>

</div>
