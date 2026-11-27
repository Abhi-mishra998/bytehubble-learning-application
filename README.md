# ByteHubble AI Learning

A polished demo frontend for an Agentic AI Learning Platform. Containerized
and deployed to AWS **ap-south-1** (Mumbai) via Terraform.

All agent/workflow/deployment interactions in the UI are **simulated** and
clearly labelled. Nothing calls an LLM or deploys real infra from the UI.

See [`AGENT.md`](./AGENT.md) for operating rules and decisions.

---

## 1. Container contract

- Listens on **:8080**
- `GET /healthz` → `200 {"status":"ok"}`
- SPA deep routes serve `index.html`
- Runs as non-root UID `101` (`nginxinc/nginx-unprivileged`)

## 2. Architecture (ap-south-1)

```
GitHub ──OIDC──▶ GitHub Actions ──build──▶ ECR (ap-south-1)
                                                 │
                                                 ▼
 Internet ──:80──▶ ALB (2 AZs public subnets) ──:8080──▶ ECS Fargate task
                                                              │
                                                              ▼
                                                     CloudWatch Logs (7d)
```

- 1 VPC · 2 public subnets · IGW · **no NAT Gateway** (deliberate; task runs
  in a public subnet, task SG allows :8080 only from ALB SG).
- ECS Fargate `0.25 vCPU / 0.5 GB`, 1 task, `assign_public_ip = true`.
- ALB HTTP :80, AWS-generated DNS, no custom domain, no HTTPS.
- Terraform in two root stacks: `00-bootstrap` (state bucket, ECR, OIDC role),
  `10-app` (VPC, ALB, ECS, log group). S3 state with
  `use_lockfile = true` — no DynamoDB.

Rejected without discussion: EKS, EC2 launch type, NAT Gateway, RDS, Redis,
Route 53 custom domain, ACM/HTTPS, WAF, CloudFront, Container Insights.

## 3. Validation (cloud only — no local Mac execution)

Phase 1 is validated by [`.github/workflows/ci.yml`](.github/workflows/ci.yml):
build → `docker build` → run container → `curl /healthz`, `/`, and a deep
SPA route. Green = PASS.

Phase 2 is validated after deploy by:

```
# in CloudShell or on the Actions runner
curl -I  http://<alb_dns>/
curl -fs http://<alb_dns>/healthz
aws ecs describe-services ... --region ap-south-1
aws elbv2 describe-target-health --target-group-arn ...
aws logs tail /ecs/bytehubble-ai-learning --region ap-south-1
```

Evidence is appended to `TEST_RESULTS.md` (created on first run).

## 4. Deploy flow

```
cd infra/terraform/00-bootstrap
terraform init && terraform plan -out tfplan \
  -var aws_region=ap-south-1 \
  -var github_owner=<OWNER> -var github_repo=<REPO>
terraform apply tfplan
# → outputs: ecr_repository_url, deploy_role_arn, state_bucket_name

# CI builds + pushes the image (see .github/workflows/deploy.yml)
# After the first image is in ECR:

cd ../10-app
terraform init && terraform plan -out tfplan \
  -var aws_region=ap-south-1 \
  -var image_uri=<ECR_URI_WITH_SHA>
terraform apply tfplan
# → outputs: alb_dns_name
```

Browse `http://<alb_dns_name>/` and `/healthz`.

## 5. Teardown

```
cd infra/terraform/10-app     && terraform destroy -var aws_region=ap-south-1
cd ../00-bootstrap            && terraform destroy -var aws_region=ap-south-1  # optional
```

`10-app` destroy removes every hourly-billed resource (ALB, ECS, public IPs,
VPC). Leaving `00-bootstrap` costs only ECR storage + S3 state (≤ \$0.20/mo
in practice; verify at test `P2-31`).

## 6. Cost model

> **User override:** owner explicitly asked to skip the pricing-lookup gate
> and ship the code. Rates below are left as **TBD** on purpose; look them
> up on AWS before the first `terraform apply` if cost sign-off matters.
> They are NOT recalled from memory in this repo.

Hourly/continuous resources in `ap-south-1`:

| Resource | Qty | Unit | Rate | Monthly (730h) | Source |
|---|---|---|---|---|---|
| Fargate vCPU-hour | 0.25 | $/vCPU-h | TBD | — | Fargate pricing page |
| Fargate GB-hour | 0.5 | $/GB-h | TBD | — | Fargate pricing page |
| ALB | 1 | $/h | TBD | — | ELB pricing page |
| ALB LCU | demo-level | $/LCU-h | TBD | — | ELB pricing page |
| Public IPv4 | up to 3 | $/IP-h | TBD | — | VPC pricing page |
| CW Logs ingest | demo-level | $/GB | TBD | — | CW pricing page |
| ECR storage | few images | $/GB-mo | TBD | — | ECR pricing page |

**Public IPv4 charges** are the cost most often missed in this shape (per ALB
AZ node + task public IP, billed hourly). Accounted for above, verified
before `apply`.

## 7. Test checklist (pre-flight → post-deploy)

| ID | Checks | Pass criterion |
|---|---|---|
| P1-01..11 | Build, container, /healthz, SPA fallback, non-root, no new backend | CI green |
| P2-00a | `aws sts get-caller-identity` returns account+ARN | — |
| P2-00b | Region = `ap-south-1` | — |
| P2-00c | Pricing recorded with URL+timestamp | COST section populated |
| P2-04 | `terraform fmt -check -recursive` | exit 0 |
| P2-05 | `terraform validate` | exit 0 |
| P2-06 | post-apply `terraform plan -detailed-exitcode` | exit 0 |
| P2-07 | State encrypted + `use_lockfile = true` | verified |
| P2-15 | `curl -I http://<alb>/` | 200 |
| P2-16 | Target group healthy | all `healthy` |
| P2-17 | Task SG ingress 8080 from **ALB SG only** | verified |
| P2-24 | SPA deep refresh over cloud URL | 200 index.html |
| P2-25 | `/healthz` over cloud URL | 200 JSON |
| P2-26 | CW log group exists, retention 7d | — |
| P2-30 | `terraform destroy` on `10-app` removes all hourly resources | plan after = 0 |

Full evidence (real stdout, timestamps, account IDs redacted) captured in
`TEST_RESULTS.md` when tests run.

## 8. Common failures

| Symptom | Likely cause | Action |
|---|---|---|
| Service stuck `PENDING` | image pull fails | check task events: `aws ecs describe-services` |
| Target `unhealthy` | `/healthz` not 200 or wrong port | check container port 8080, `nginx.conf` |
| `apply` hangs | missing `wait_for_steady_state` / circuit breaker | both set in `10-app` main.tf |
| OIDC 403 from Actions | wrong `sub` condition | match `repo:<owner>/<repo>:ref:refs/heads/main` |
