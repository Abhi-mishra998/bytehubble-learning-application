# SETUP.md — End-to-End Deploy & Verify

One runbook. Copy-paste the commands. Everything below runs in **AWS CloudShell**
(`ap-south-1`) or **GitHub Actions** — nothing on your Mac.

**Repo:** https://github.com/Abhi-mishra998/bytehubble-learning-application
**Region:** `ap-south-1` (hard-locked — any other region is rejected by Terraform).

---

## 0. One-time prerequisites

- An AWS account you can sign into.
- Open **AWS CloudShell** in the top bar of the AWS Console, then switch the
  region selector to **Asia Pacific (Mumbai) `ap-south-1`**.
- Confirm identity:
  ```bash
  aws sts get-caller-identity
  aws configure get region   # should print ap-south-1
  ```
  If the region isn't `ap-south-1`:
  ```bash
  aws configure set region ap-south-1
  ```

---

## 1. Bootstrap stack (run ONCE — creates S3 state bucket, ECR repo, OIDC role)

In CloudShell:

```bash
git clone https://github.com/Abhi-mishra998/bytehubble-learning-application.git
cd bytehubble-learning-application/infra/terraform/00-bootstrap
terraform init
terraform plan -out tfplan
# Review the plan (what's being created, how many resources)
terraform apply tfplan
terraform output
```

Keep these three output values — you'll paste them into GitHub in step 2:

- `state_bucket_name` → unique S3 bucket for Terraform state
- `ecr_repository_url` → `…dkr.ecr.ap-south-1.amazonaws.com/bytehubble-ai-learning`
- `deploy_role_arn`    → IAM role ARN that GitHub Actions assumes via OIDC

### (Optional) Migrate bootstrap state to S3

The bootstrap stack starts with local state. If you want it in S3 as well:

```bash
# Edit infra/terraform/00-bootstrap/versions.tf and uncomment the backend "s3" block.
# Fill in the bucket name you got from `terraform output state_bucket_name`.
terraform init -migrate-state   # answer "yes" when prompted
```

---

## 2. Configure GitHub repo Variables (one-time)

Go to:
`https://github.com/Abhi-mishra998/bytehubble-learning-application/settings/variables/actions`

Add three repository **Variables** (not Secrets — these aren't sensitive):

| Name | Value |
|---|---|
| `AWS_DEPLOY_ROLE_ARN` | the `deploy_role_arn` from step 1 |
| `TF_STATE_BUCKET`     | the `state_bucket_name` from step 1 |
| `PROJECT_OWNER`       | `abhi-mishra` (or any string you want for tags) |

---

## 3. Trigger a deploy

Any of these runs the deploy pipeline:

- Push any commit to `main`, **or**
- GitHub UI → Actions → **deploy** → **Run workflow**

The workflow (`.github/workflows/deploy.yml`):

1. Assumes `AWS_DEPLOY_ROLE_ARN` via OIDC (no long-lived keys).
2. `docker buildx build --push` → `${ecr}/bytehubble-ai-learning:${git_sha}`.
3. `terraform init` the `10-app` stack using `TF_STATE_BUCKET` as its backend.
4. `terraform plan -out tfplan` — uploaded as a workflow artifact so you can
   download and read it.
5. `terraform apply -auto-approve tfplan` — creates VPC, subnets, IGW, SGs,
   ALB, target group, ECS cluster, task definition, service, CW log group.
6. Prints `alb_url` and `curl`s `/healthz`.

When it goes green, the **job summary** shows the ALB URL. Open it in a
browser.

---

## 4. End-to-end verification

Run in CloudShell after the deploy workflow is green. Replace `<ALB_DNS>` with
`alb_dns_name` from the workflow output (or `terraform output -raw alb_dns_name`).

```bash
# 4.1 ALB reachable, SPA loads
curl -I "http://<ALB_DNS>/"
# Expect: HTTP/1.1 200

# 4.2 Health endpoint
curl -fsS "http://<ALB_DNS>/healthz" ; echo
# Expect: {"status":"ok","app":"bytehubble-ai-learning"}

# 4.3 SPA deep-route fallback (refresh-safe)
curl -s -o /dev/null -w "%{http_code}\n" "http://<ALB_DNS>/learning-paths"
# Expect: 200

# 4.4 Target group healthy
TG_ARN=$(aws elbv2 describe-target-groups \
  --names bytehubble-ai-learning-tg \
  --region ap-south-1 --query 'TargetGroups[0].TargetGroupArn' --output text)
aws elbv2 describe-target-health --target-group-arn "$TG_ARN" --region ap-south-1 \
  --query 'TargetHealthDescriptions[].TargetHealth.State'
# Expect: [ "healthy" ]

# 4.5 ECS service steady
aws ecs describe-services \
  --cluster bytehubble-ai-learning-cluster \
  --services bytehubble-ai-learning-svc \
  --region ap-south-1 \
  --query 'services[0].{desired:desiredCount,running:runningCount,status:status}'
# Expect: desired=1, running=1, status=ACTIVE

# 4.6 Security group least privilege (task SG ingress = ALB SG id only)
TASK_SG=$(aws ec2 describe-security-groups \
  --filters Name=group-name,Values=bytehubble-ai-learning-task \
  --region ap-south-1 --query 'SecurityGroups[0].GroupId' --output text)
aws ec2 describe-security-groups --group-ids "$TASK_SG" --region ap-south-1 \
  --query 'SecurityGroups[0].IpPermissions'
# Expect: one rule, port 8080, UserIdGroupPairs points to the ALB SG — no CIDRs.

# 4.7 Application logs flowing
aws logs tail /ecs/bytehubble-ai-learning --region ap-south-1 --since 5m --format short
# Expect: nginx access lines from the curls above.

# 4.8 No drift
cd ~/bytehubble-learning-application/infra/terraform/10-app
terraform init -reconfigure \
  -backend-config="bucket=$(aws ssm get-parameter ... || echo YOUR_BUCKET)" \
  -backend-config="key=10-app/terraform.tfstate"
terraform plan -detailed-exitcode \
  -var "image_uri=$(aws ssm ... || paste manually)" \
  -var "owner=abhi-mishra"
# Exit code 0 = no changes = no drift.
```

Browser smoke-test:
1. Open `http://<ALB_DNS>/` — ByteHubble sidebar + wordmark visible.
2. Click every sidebar item — Dashboard, Learning Paths, Courses, Agent
   Playground, Workflow, AWS Architecture, Deployment.
3. Agent Playground → press a starter prompt → trace + answer appear.
4. Workflow → **Run simulated workflow** → nodes animate.
5. Deployment → **Simulate deploy** → pipeline steps tick through.
6. Hard-refresh on `/learning-paths` → still works (SPA fallback).

---

## 5. Making changes

| You want to change… | Edit this file | Then |
|---|---|---|
| Any UI content / copy | `src/pages/*.tsx`, `src/data/content.ts` | Commit + push → CI + deploy run |
| Styling, colours | `src/index.css`, `tailwind.config.ts` | Same |
| Add a new page | New file in `src/pages/`, add a `<Route>` in `src/main.tsx`, add link in `src/components/Sidebar.tsx` | Same |
| Logo | `src/components/Logo.tsx` (inline SVG) | Same |
| Container port, health path | `nginx.conf` **and** `infra/terraform/10-app/variables.tf` (`container_port`) | Keep them in sync |
| Fargate size | `infra/terraform/10-app/variables.tf` (`cpu`, `memory`) | Push |
| How many tasks | `infra/terraform/10-app/variables.tf` (`desired_count`) | Push |
| VPC CIDR | `infra/terraform/10-app/variables.tf` (`vpc_cidr`) | **Destructive** — see §7 |
| Region | `infra/terraform/*/variables.tf` + remove the `validation` block | Only if you really mean it |
| Allowed GitHub branches | `infra/terraform/00-bootstrap/variables.tf` (`github_branches`) | `terraform apply` on `00-bootstrap` |
| Add another GitHub repo to the trust | same `github_owner` + `github_repo` or restructure | Same |

Every change goes through the same loop: edit → commit → push → CI goes green
→ deploy workflow builds + applies → re-run §4 to verify.

---

## 6. Rolling back a bad deploy

Two levels.

- **Fast (app only):** Re-run the deploy workflow from a previous commit. The
  ECS deployment circuit breaker auto-rolls-back a failing deploy, but if the
  new image is bad in a way that still passes health checks, re-deploying an
  older SHA fixes it.
- **Terraform (infra changed):** check out the previous commit of
  `infra/terraform/10-app/`, run the deploy workflow — `terraform apply`
  converges to the older infra state.

---

## 7. Teardown (stop the hourly charges)

**Hourly resources only** (keeps ECR + state):

```bash
cd ~/bytehubble-learning-application/infra/terraform/10-app
terraform init \
  -backend-config="bucket=<TF_STATE_BUCKET>" \
  -backend-config="key=10-app/terraform.tfstate"
terraform destroy \
  -var "image_uri=any_string_is_fine_for_destroy" \
  -var "owner=abhi-mishra"
```

After this: no ALB, no ECS, no public IPs, no VPC. Rest cost ≈ pennies/month
(S3 state + ECR images).

**Full teardown** (also removes ECR + state bucket):

```bash
# First empty the ECR repo
aws ecr batch-delete-image --region ap-south-1 \
  --repository-name bytehubble-ai-learning \
  --image-ids "$(aws ecr list-images --region ap-south-1 \
      --repository-name bytehubble-ai-learning --query 'imageIds' --output json)" \
  || true

# Then destroy the bootstrap
cd ~/bytehubble-learning-application/infra/terraform/00-bootstrap
terraform destroy
```

Do **not** force-delete the S3 state bucket by hand; `terraform destroy`
handles it (the bucket is set to `force_destroy = false`, so empty it first
if Terraform complains).

---

## 8. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Deploy workflow fails at "Configure AWS credentials (OIDC)" | `AWS_DEPLOY_ROLE_ARN` repo variable missing or wrong | Set it per §2 |
| OIDC `403: Not authorized to perform sts:AssumeRoleWithWebIdentity` | Branch not in `github_branches`, or repo path mismatch | Edit `00-bootstrap/variables.tf`, re-apply |
| `terraform plan` on `10-app` fails: "image_uri required" | You ran it by hand; CI passes it automatically | `terraform plan -var image_uri=<ECR_URI>` |
| ECS task stuck `PENDING` for >2 min | Image pull failing | `aws ecs describe-services ...` — look at `events` |
| ALB target `unhealthy` | Container not on 8080, or `/healthz` 404 | `aws logs tail /ecs/bytehubble-ai-learning` |
| ALB URL returns 503 | No healthy targets (circuit breaker rolled back) | Check the deploy workflow's final step logs |
| `terraform apply` hangs | shouldn't — `wait_for_steady_state = true` + circuit breaker end it fast | Check ECS service events |

---

## 9. Summary of the knobs

- `infra/terraform/00-bootstrap/variables.tf` — GitHub owner/repo/branches, tags.
- `infra/terraform/10-app/variables.tf` — image, port, cpu, memory, desired count, VPC CIDR.
- `nginx.conf` — port, health path, caching, headers.
- `.github/workflows/ci.yml` — Phase 1 cloud validation (self-contained).
- `.github/workflows/deploy.yml` — build + push + terraform apply.

Golden rule: **every change goes to `main` → both workflows run → §4 verifies
the live service.** No local testing, no console clicks.
