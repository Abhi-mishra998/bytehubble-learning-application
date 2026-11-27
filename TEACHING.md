# TEACHING.md — ByteHubble AI Learning, Explained

A guided tour of this project for students: **what we built, why each piece
exists, and how every AWS service does its job**. Think of this file as a
lesson plan — read it top-to-bottom and you can teach the full pipeline.

---

## 0. The one-sentence picture

> We took a React website, packed it into a shipping box (Docker image),
> parked the box in an AWS warehouse (ECR), and told AWS to run that box
> behind a doorman (ALB) in Mumbai — all described in code (Terraform), and
> all deployed automatically by GitHub Actions.

If a student remembers only one sentence, make it that one.

---

## 1. Why this project exists

Every modern application has **two halves**:

1. The **code** that runs in users' browsers.
2. The **infrastructure** in a data centre that serves that code to the
   internet.

Developers often learn only half #1 and treat half #2 as magic. This repo is
a complete, small, honest example of **both halves**, with real AWS resources
deployed in Mumbai (`ap-south-1`).

Everything AI/agent-related you see **in the app** is a simulated demo. The
*real* learning happens in how we ship the site: containers, IAM roles,
load balancers, infrastructure-as-code, OIDC authentication, CI/CD.

---

## 2. The big picture — one diagram

```
┌────────┐  push to main    ┌───────────────────┐
│ You    │─────────────────▶│   GitHub Actions  │
│ (dev)  │                   │ (CI + Deploy)     │
└────────┘                   └────────┬──────────┘
                                      │ 1. Build Docker image
                                      │ 2. Assume AWS role (via OIDC)
                                      │ 3. Push image to ECR
                                      │ 4. terraform apply (10-app)
                                      ▼
                   ┌──────────────────────────────────────┐
                   │       AWS Account — ap-south-1       │
                   │                                      │
                   │  ┌───────┐    ┌────────────────┐    │
                   │  │  ECR  │◀───│ ECS Fargate    │    │
                   │  │ image │    │   task         │    │
                   │  │ store │    │  nginx :8080   │    │
                   │  └───────┘    └───────┬────────┘    │
                   │                        │             │
                   │                        │ :8080       │
                   │                        ▼             │
                   │             ┌──────────────────┐    │
Internet ─── :80 ─▶│             │  Application LB  │    │
(student           │             │  (ALB) 2 AZs     │    │
 browser)          │             └──────────────────┘    │
                   │                        │             │
                   │                        ▼             │
                   │             ┌──────────────────┐    │
                   │             │ CloudWatch Logs  │    │
                   │             │  (7-day keep)    │    │
                   │             └──────────────────┘    │
                   └──────────────────────────────────────┘
```

Keep that picture open while you read the rest.

---

## 3. The repo folder-by-folder

```
end-end-application/
├── AGENT.md               ← operating rules (what we will & won't do)
├── README.md              ← the quick intro for someone who lands on GitHub
├── SETUP.md               ← step-by-step runbook (apply, verify, teardown)
├── TEACHING.md            ← THIS FILE
│
├── index.html             ← the single HTML page the whole SPA boots from
├── package.json           ← lists npm dependencies (React, Vite, Tailwind…)
├── vite.config.ts         ← build tool config
├── tailwind.config.ts     ← styling theme (colours, fonts, animations)
├── postcss.config.js      ← CSS pipeline glue (Tailwind + Autoprefixer)
├── tsconfig*.json         ← TypeScript settings
│
├── src/                   ← ALL the React UI code
│   ├── main.tsx           ← app entry: mounts React into index.html, routes
│   ├── App.tsx            ← outer layout: Sidebar + TopBar + <Outlet/>
│   ├── index.css          ← Tailwind directives + custom classes
│   ├── components/        ← reused UI pieces
│   │   ├── Logo.tsx       ← the ByteHubble glyph + wordmark
│   │   ├── Sidebar.tsx    ← left nav with logo on top
│   │   ├── TopBar.tsx     ← top bar: search, region chip, 'Launch demo'
│   │   └── SimulatedBadge.tsx ← the amber 'Simulated' tag
│   ├── data/
│   │   └── content.ts     ← static demo data (paths, courses, activity)
│   └── pages/             ← one file per sidebar page, each is a <Route>
│       ├── Dashboard.tsx
│       ├── LearningPaths.tsx
│       ├── Courses.tsx
│       ├── Playground.tsx       ← simulated agent chat
│       ├── Workflow.tsx         ← animated DAG of an agent pipeline
│       ├── Architecture.tsx     ← interactive AWS diagram
│       └── DeploymentStatus.tsx ← simulated deploy pipeline
│
├── Dockerfile             ← recipe to build the container image
├── nginx.conf             ← the tiny web server config inside the container
├── .dockerignore          ← files kept OUT of the image (node_modules, etc.)
├── .gitignore             ← files kept OUT of git (secrets, tf state, etc.)
│
├── .github/
│   └── workflows/
│       ├── ci.yml         ← runs on every push: build + test the container
│       └── deploy.yml     ← runs on main: build → push to ECR → terraform
│
└── infra/
    └── terraform/
        ├── 00-bootstrap/  ← one-time setup: state bucket, ECR, OIDC role
        │   ├── versions.tf    ← terraform + provider versions
        │   ├── variables.tf   ← inputs (github owner/repo, region)
        │   ├── main.tf        ← the actual resources
        │   ├── outputs.tf     ← values the next stack needs
        │   └── terraform.tfvars.example
        └── 10-app/        ← the hourly-billed stack: VPC, ALB, ECS, logs
            ├── versions.tf
            ├── variables.tf
            ├── main.tf
            ├── outputs.tf
            └── terraform.tfvars.example
```

### Why two Terraform stacks?

- `00-bootstrap` creates things that **should outlive the demo** (the S3
  bucket that stores Terraform's own memory, the ECR image shelf, the IAM
  role that GitHub assumes).
- `10-app` creates everything that **costs money per hour** (ALB, ECS task,
  public IPs). When class is over, we destroy only `10-app` and the money
  stops — but the images and setup remain for next time.

**Analogy:** `00-bootstrap` is the gas and water connection to your house.
`10-app` is the air conditioner — you can turn it off, but you don't
disconnect the gas.

---

## 4. The frontend stack — what each tool does, in plain English

| Tool | What it is | Why we picked it |
|---|---|---|
| **React** | A library for building UIs from small reusable pieces (components). | It's the industry default. Students will see React at every job. |
| **TypeScript** | JavaScript with type labels so the editor catches mistakes before the browser does. | Catches "I called `.length` on a number" bugs at build time, not in front of users. |
| **Vite** | A super-fast build tool. It bundles our many files into a few optimised ones for the browser. | Faster than old tools (webpack). Simple config. |
| **Tailwind CSS** | A library of tiny CSS classes like `px-4 bg-black rounded-lg`. | You write styles directly in the markup. No "I named my class `.card` but what colour was it?" confusion. |
| **React Router** | Makes `example.com/learning-paths` work without a server for each page. | A Single-Page Application (SPA) needs client-side routing. |
| **lucide-react** | A set of clean SVG icons. | Icons without 100 PNG files. |

### How a page actually renders

```
browser types URL
     │
     ▼
nginx inside the container returns index.html
     │
     ▼
index.html loads JS bundles built by Vite
     │
     ▼
main.tsx calls React to attach to <div id="root">
     │
     ▼
React Router looks at the URL and picks a page
     │
     ▼
That page component renders, using data from src/data/content.ts
```

No backend server runs for the UI. The whole site is a pile of static files;
nginx just hands them to the browser.

---

## 5. The container — the shipping box analogy

A **container** is a sealed, portable copy of our app + a mini operating
system. "Sealed" means: *it runs identically on your laptop, a GitHub
runner, or AWS.* No "but it worked on my machine."

### Our Dockerfile has **two stages**

```
┌──────────────────────┐        ┌──────────────────────────┐
│  Stage 1: BUILDER    │        │  Stage 2: RUNTIME        │
│  node:20-alpine      │ ─copy▶ │  nginx-unprivileged      │
│  installs deps,      │  /dist │  serves /dist on :8080   │
│  compiles the app    │        │  non-root UID 101        │
└──────────────────────┘        └──────────────────────────┘
      throwaway                      the only layer we ship
```

**Why two stages?** We only need Node.js to *compile* the site. Users don't
need Node to *see* the site. So we throw away the Node layer and ship a
tiny image (~30 MB) that just has nginx + the compiled HTML/JS/CSS.

### The container contract (important for the quiz)

- Listens on **port 8080** (not 80 — non-root processes can't bind below 1024).
- `GET /healthz` returns **200** with `{"status":"ok"}`. This is how the
  load balancer knows the container is alive.
- Unknown URLs serve `index.html`. That's the SPA "deep-link refresh" fix:
  if the user refreshes on `/learning-paths`, nginx returns index.html and
  React Router figures out the rest.
- Runs as **user 101**, not root. Smaller attack surface.

---

## 6. AWS services — each one, simply

### 6.1 Region: `ap-south-1` (Mumbai)

All regional resources live here. **Lower latency for Indian users** and
all ap-south-1 pricing. A region is basically "a cluster of AWS data
centres" in one city.

A region contains multiple **Availability Zones (AZs)** — physically separate
buildings. We use **2 AZs** because the ALB requires at least two.

### 6.2 ECR — Elastic Container Registry

**What it is:** a private place to store Docker images.

**Analogy:** Dropbox for container images.

**Why we need it:** ECS can't pull a Docker image from your laptop. It needs
a reachable registry. ECR is AWS's one.

**How we use it:** the deploy workflow tags the image with the git commit
SHA (e.g. `093cba5`) and pushes it to the repo
`bytehubble-ai-learning`. ECS task definitions point to a specific image
tag.

### 6.3 VPC — Virtual Private Cloud

**What it is:** a private network inside AWS, owned only by us.

**Analogy:** your own apartment in a giant building. AWS is the building,
your VPC is one apartment, other customers have their own.

**Our VPC layout:**

```
          VPC  10.42.0.0/16
          ┌───────────────────────────────────────────────┐
          │                                               │
          │   Public Subnet A (AZ 1)   Public Subnet B    │
          │   10.42.0.0/24             10.42.1.0/24       │
          │        │                        │             │
          │        ▼                        ▼             │
          │   ┌────────┐             ┌────────┐           │
          │   │ ALB    │ ◀───────────│ ECS    │           │
          │   │ node   │             │ task   │ (floats   │
          │   └────────┘             └────────┘  across)  │
          │                                               │
          │        ▲                        ▲             │
          │        │                        │             │
          │        └──── Route Table ───────┘             │
          │                 │                             │
          │                 ▼                             │
          │           ┌──────────┐                        │
          │           │ Internet │ ◀── 0.0.0.0/0          │
          │           │ Gateway  │                        │
          │           └──────────┘                        │
          └───────────────────────────────────────────────┘
```

### 6.4 Subnets, IGW, and "public vs private"

- **Subnet** = a slice of the VPC pinned to one AZ.
- **Public subnet** = a subnet whose route table sends `0.0.0.0/0` (anywhere)
  through the **Internet Gateway (IGW)**.
- Our Fargate task lives in a **public subnet** with `assign_public_ip = true`.

**Why public and not private?** In a production system you'd put the task in a
private subnet behind a NAT Gateway. NAT Gateway costs about $32/month. For
a learning demo we skip it — but then the task needs its own public IP so it
can pull from ECR and send logs to CloudWatch.

**But is that insecure?** No. The task has a public IP, but its **security
group** only accepts traffic on port 8080 from the ALB's security group.
The internet can't reach it directly even though it sits in a public subnet.

### 6.5 Security Groups — the stateful firewall

A **security group (SG)** is a rule list that says "allow this inbound
traffic, deny everything else". They're **stateful** — if we allow inbound
on port 8080, the reply is automatically allowed back out.

We use **two** SGs:

```
┌──────────────────────────────────────┐
│ ALB SG:     ingress :80  from   ANY  │  ← Internet knocks here
│             egress    *  to     ANY  │
└──────────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────┐
│ Task SG:    ingress :8080 from ALB SG│  ← ONLY ALB can reach the task
│             egress     *  to    ANY  │
└──────────────────────────────────────┘
```

Note the magic: the Task SG's source isn't an IP range, it's "the ALB SG".
If the ALB's IP ever changes, the rule still works. This is called
**security-group-as-source** and it's the least-privilege pattern for
ALB-in-front-of-task architectures.

### 6.6 ALB — Application Load Balancer

**What it is:** a reverse proxy that AWS runs for you. It takes requests on
port 80 and forwards them to your container on port 8080.

**Analogy:** the doorman of a restaurant. You arrive at the door, they
seat you at a free table.

**Why we need it:**
1. **A stable public DNS name.** `bytehubble-ai-learning-alb-…elb.amazonaws.com`
   doesn't change when the container restarts.
2. **Health checks.** The ALB hits `/healthz` every 15 seconds. If the task
   stops answering 200, the ALB stops sending it traffic.
3. **Scale-out safety.** When we have more than one task someday, the ALB
   fans traffic across them.
4. **Two AZs.** The ALB has one node per AZ. If a whole AZ dies, the other
   keeps serving.

**Target group** = the list of IPs (or instances) the ALB knows about. We use
`target_type = "ip"` because Fargate tasks don't have EC2 instance IDs —
they have raw IP addresses in the VPC.

**Listener** = "when port 80 gets a request, forward to this target group".

### 6.7 ECS — Elastic Container Service (Fargate)

ECS is AWS's **container orchestrator** — it decides *which* container runs
*where*. Fargate is the serverless mode: *you don't manage any servers*.
You say "run 1 task with 0.25 vCPU and 0.5 GB RAM" and AWS finds a hidden
server somewhere to run it on.

#### Three pieces to understand

```
    ┌──────────────┐   describes   ┌──────────────────────┐
    │   Cluster    │ ─────────────▶│  Task Definition     │
    │  (a logical  │   runs tasks  │  "run image X with   │
    │   bucket)    │               │   CPU/mem/logs/role" │
    └──────────────┘               └──────────────────────┘
          │                                  ▲
          │                                  │ references
          ▼                                  │
    ┌─────────────────────────────────────────────┐
    │  Service                                    │
    │  "keep 1 running task of that definition,   │
    │   put them in these subnets, with this SG,  │
    │   register them in this target group"       │
    └─────────────────────────────────────────────┘
```

#### Why ECS and not Kubernetes (EKS)?

EKS gives you Kubernetes, which is powerful but comes with ~$75/month
control-plane cost and a steep learning curve. For **one container** we
save both. ECS is the lazy, cheap, correct answer here.

#### Two IAM roles in a task definition

- **Task execution role** — what ECS (the platform) is allowed to do to run
  the task: pull the image from ECR, write logs to CloudWatch.
- **Task role** — what *your container* is allowed to do once it's running.
  Ours is empty because nginx doesn't call any AWS APIs.

#### Deployment safety nets

```
wait_for_steady_state = true           ← Terraform waits until the new
                                          task is running and healthy
deployment_circuit_breaker {
  enable   = true
  rollback = true                      ← If the new task crashes, ECS
}                                         automatically goes back to the
                                          previous version
```

### 6.8 CloudWatch Logs

**What it is:** AWS's log storage service.

**How our logs flow:**

```
container stdout ──[awslogs driver]──▶ CloudWatch log group  /ecs/bytehubble-ai-learning
                                             │
                                             ▼ retention: 7 days (old logs auto-deleted)
                                        you can tail them with:
                                        aws logs tail /ecs/bytehubble-ai-learning --follow
```

Nginx writes access log lines to stdout; the `awslogs` driver pumps each line
into CloudWatch; we keep 7 days to save money.

### 6.9 S3 — for Terraform state

**What is Terraform state?** A JSON file that remembers *every resource
Terraform created* and its current settings. Without state, terraform has
amnesia.

We store that file in an **S3 bucket** (with versioning and AES encryption).
Two reasons:

1. **Teamwork.** Anyone on the team can `terraform apply` and get the same
   view of the world.
2. **Locking.** `use_lockfile = true` means S3 writes a tiny lockfile next
   to the state during an apply, so two people can't apply at once and
   corrupt it.

(We deliberately *don't* use DynamoDB for locking anymore — S3-native
locking has been supported since Terraform 1.10.)

### 6.10 IAM + GitHub OIDC — the no-passwords magic

The oldest mistake in cloud: putting an AWS access key in GitHub Secrets.
Those keys leak, get committed, and attackers drain your account.

**OIDC (OpenID Connect)** lets GitHub say to AWS: *"I promise this request
is from a workflow running in Abhi-mishra998/bytehubble-learning-application
on branch main."* AWS trusts GitHub's signature (because we registered
GitHub as a known OIDC provider) and hands back **short-lived credentials**.

```
┌─────────────────┐          ┌────────────────┐         ┌──────────────┐
│ GitHub Actions  │──token──▶│ GitHub OIDC    │         │     AWS      │
│ workflow run    │          │ issuer         │ ───┐    │  STS         │
└─────────────────┘          └────────────────┘    │    │ AssumeRole   │
         ▲                                          │    │ WithWeb      │
         │                                          ▼    │ Identity     │
         │           ┌──────────────────────────────────┐│              │
         │           │ Trust policy on IAM role:        ││              │
         └──────────│ "Only accept tokens where         │└──────────────┘
      short-lived    │  sub = repo:Abhi-mishra998/...   │       │
      AWS creds      │  aud = sts.amazonaws.com"        │       │
                     └──────────────────────────────────┘       │
                                                        ◀───────┘
                                                        temp AWS creds
                                                        (valid ~1 hour)
```

**Key teaching point:** no long-lived secrets anywhere. We don't store an
AWS key. The whole trust is: *GitHub signs tokens, AWS verifies the signature
and the claims, access granted for an hour.*

The `sub` claim comes in two formats; both must be allowed:

- `repo:OWNER/REPO:ref:refs/heads/main` — classic
- `repo:OWNER@<owner_id>/REPO@<repo_id>:ref:refs/heads/main` — new, pinned
  to numeric IDs so renaming a repo doesn't break the trust

---

## 7. The full request flow — one trip through everything

Student opens `http://bytehubble-ai-learning-alb-…elb.amazonaws.com/` →

```
 1. DNS resolves the ALB hostname to two IPs (one per AZ)
       │
 2. Browser opens TCP :80 to the closer IP
       │
 3. ALB SG allows :80 from anywhere   ✅
       │
 4. ALB checks its listener: "port 80 → forward to target group"
       │
 5. Target group has one healthy IP — the Fargate task's private IP
       │
 6. ALB opens TCP :8080 to that IP
       │
 7. Task SG allows :8080 FROM ALB SG only   ✅
       │
 8. Inside the task: nginx receives the request
       │
 9. For "/" → nginx serves index.html from /usr/share/nginx/html
       For "/learning-paths" → same (SPA fallback)
       For "/healthz" → nginx returns {"status":"ok"}
       │
10. Response travels back the same path
       │
11. Nginx access log line goes to stdout
       │
12. awslogs driver ships that line to CloudWatch group
       /ecs/bytehubble-ai-learning
       │
13. Browser renders React → React Router shows the right page
```

Every layer in this chain earns its spot: DNS, TLS-less HTTP (demo-only),
ALB, SGs, VPC routing, container, nginx, SPA routing.

---

## 8. Terraform — infrastructure as code, in plain English

**What it is:** a tool where you *describe* the AWS you want (in `.tf`
files) and Terraform figures out what to create, change or delete to match.

**Why we love it:**

1. **Repeatable.** Destroy and rebuild everything with one command.
2. **Reviewable.** Every infra change goes through a git PR.
3. **Portable.** The same `.tf` can target a different account/region.
4. **No clicking.** Nobody can "fix it in the console" and forget — if it's
   not in `.tf`, it doesn't exist.

**The workflow:**

```
you edit *.tf     →   terraform plan   →   terraform apply
                     (shows the diff)       (makes it so)
```

### Key terraform ideas used here

| Idea | Where in our code | What it does |
|---|---|---|
| `required_version >= 1.10` | `versions.tf` | Won't run on old Terraform. |
| `validation` block | `variables.tf` | Rejects any region ≠ ap-south-1 BEFORE any resource is made. |
| `default_tags` | `versions.tf` | Every resource gets `Project`, `Owner`, `Stack` tags. |
| `locals` | `main.tf` | Compute names once, reuse everywhere. |
| `data` sources | `main.tf` | Read existing AWS data (like AZ names) without creating. |
| Remote state in S3 | `versions.tf` backend | State lives in S3, locked natively. |

---

## 9. GitHub Actions — the automatic shipper

Two workflows in `.github/workflows/`:

### 9.1 `ci.yml` — self-contained Phase 1 validation (runs on every push/PR)

```
1. Checkout code
2. npm install && npm run build
3. docker build .
4. Check: image user is NOT root
5. docker run -p 8080:8080
6. curl /healthz (expect 200)
7. curl / (expect 200)
8. curl /learning-paths (expect 200, SPA fallback)
```

No AWS needed. This proves the site builds and the container works, before
we spend a cent.

### 9.2 `deploy.yml` — ships to AWS (runs on push to main)

```
1. aws-actions/configure-aws-credentials (via OIDC — no AWS keys!)
2. aws sts get-caller-identity   (sanity)
3. amazon-ecr-login (docker login to ECR)
4. docker buildx build --push → bytehubble-ai-learning:${git_sha}
5. terraform fmt -check     (style gate)
6. terraform init           (download providers, connect to S3 state)
7. terraform validate       (syntax + schema)
8. terraform plan -out tfplan     (what would change?)
9. Upload tfplan as a workflow artifact (you can download and read)
10. terraform apply tfplan  (actually make the changes)
11. curl /healthz on the ALB (prove the new version serves traffic)
```

### Permissions and variables

- `permissions.id-token: write` — this line is what makes OIDC possible.
  Without it, GitHub won't mint a signed token for the job.
- Repo **Variables** (not Secrets — they aren't sensitive):
  - `AWS_DEPLOY_ROLE_ARN` — the role to assume
  - `TF_STATE_BUCKET` — tells terraform where to find/put state
  - `PROJECT_OWNER` — the owner tag value

---

## 10. Tools we use — all in one table

| Tool | Where | Purpose |
|---|---|---|
| **Node.js 20** | build-time | Runs the Vite build |
| **npm** | build-time | Installs JS dependencies |
| **Vite** | build-time | Bundles the React app |
| **TypeScript** | build-time | Type checks `.ts`/`.tsx` |
| **Tailwind CSS** | build-time | Compiles utility classes |
| **React 18** | runtime (browser) | UI rendering |
| **React Router 6** | runtime (browser) | Client-side routing |
| **lucide-react** | runtime (browser) | Icon set |
| **Docker + Buildx** | build + deploy | Containerises the app |
| **nginx (unprivileged)** | runtime (container) | Serves static files |
| **Terraform 1.10** | deploy | Provisions AWS resources |
| **AWS CLI** | manual ops | Query/fix resources |
| **GitHub Actions** | CI/CD | Automated build + deploy |
| **AWS OIDC + IAM** | auth | Passwordless cloud access |
| **Amazon ECR** | infra | Container image store |
| **Amazon ECS (Fargate)** | infra | Serverless container runtime |
| **Amazon VPC** | infra | Private network |
| **AWS Internet Gateway** | infra | VPC's exit to the internet |
| **Application Load Balancer** | infra | Public HTTP entry, health checks |
| **Target Group** | infra | ALB's list of healthy containers |
| **Security Groups** | infra | Stateful firewall rules |
| **CloudWatch Logs** | infra | Stores container stdout |
| **Amazon S3** | infra | Stores Terraform state |
| **CloudTrail** | infra (default on) | Audit trail — we used this to find the OIDC bug |

---

## 11. The "why not X?" tour — what we deliberately skipped

A big part of engineering is **what you choose NOT to add**. For each item,
know the reason and what you'd change for a real production app.

| We skipped | Why | What production would do |
|---|---|---|
| NAT Gateway | Costs ~$32/mo; not needed with public-subnet Fargate | Put task in private subnet behind NAT, or interface endpoints |
| EKS (Kubernetes) | One container doesn't need an orchestrator | EKS when you have 10+ services, service mesh, custom schedulers |
| RDS, Redis, Queues | We have no state | A database for user data, Redis for sessions, SQS for async jobs |
| HTTPS / ACM / custom domain | A learning URL doesn't need TLS; ALB DNS is fine | ACM certificate + Route 53 record + HTTPS listener on :443 |
| CloudFront CDN | 1 user, 1 region, no need to cache globally | CloudFront in front of ALB for static asset caching + DDoS edge |
| WAF | No attackers paying attention yet | AWS WAF with managed rules on the ALB |
| Container Insights | Costs per metric; our one task is easy to debug | ON, plus alarms on p95 latency, error rate, task restarts |
| Multiple tasks + autoscaling | 1 task is enough for a demo | `desired_count` = 2+, application auto scaling policies |

Point: **cloud architecture is choices**. The right answer depends on
users, money, traffic, compliance. Our demo picks the smallest honest
shape.

---

## 12. Lesson plan — how to teach this in 60 minutes

Suggested running order:

1. **(5 min)** Show the live ALB URL in a browser. Click around. Note the
   simulated badges. Explain: the UI is secondary — the *path* from
   browser to AWS is the lesson.
2. **(5 min)** Walk through the one-diagram picture in §2. Ask students to
   explain each arrow.
3. **(10 min)** Open the Dockerfile. Explain two-stage build, non-root,
   port 8080, `/healthz`. Explain the shipping-box analogy.
4. **(15 min)** AWS services tour. Spend ~2 min each on ECR, VPC+subnets,
   ALB, ECS, CloudWatch, OIDC. Show the Architecture page in the running
   app — it's the same map.
5. **(10 min)** Open `infra/terraform/10-app/main.tf`. Point at each
   resource. Ask: "what's this, and what breaks if we delete it?"
6. **(10 min)** Walk the full request flow in §7 together, line by line.
7. **(5 min)** The "why not X?" tour. This is where production-readiness
   intuition grows.

### Student checkpoints (they should be able to answer)

- Why does the container listen on 8080 and not 80?
- Why do we have *two* security groups, not one?
- What is in ECR, and who pulls from it?
- What exactly does `wait_for_steady_state = true` wait for?
- Why do we use OIDC instead of AWS access keys?
- If I delete the ALB in the AWS console, what will the next `terraform
  plan` say?
- How do we stop the hourly charges?

---

## 13. What to do next (student exercises)

1. **Change the brand colours** in `tailwind.config.ts`, push, watch the
   deploy re-ship.
2. **Add a new page** (e.g. "Glossary"). Add the route in `src/main.tsx`,
   add a sidebar link, create the component.
3. **Bump the Fargate size** to 0.5 vCPU in `infra/terraform/10-app/variables.tf`
   and watch Terraform plan the change.
4. **Break it on purpose**: in `nginx.conf`, make `/healthz` return 503.
   Push. Observe the deployment circuit breaker roll back automatically.
5. **Tear it down** following `SETUP.md` §7. Confirm the hourly resources
   are gone.

Hands-on debugging is where the mental model locks in.

---

## 14. Final takeaway

If a student walks away understanding only this, the course was worth it:

> **Modern cloud deployment is three ideas glued together:**
>
> 1. **Container** — a portable, reproducible copy of your app.
> 2. **Infrastructure as Code** — AWS described in files, in git.
> 3. **CI/CD + OIDC** — automated, passwordless path from commit to live.
>
> The rest — ALB, ECS, VPC, CloudWatch — is just plumbing that makes those
> three ideas run safely on someone else's hardware.

Welcome to the cloud.
