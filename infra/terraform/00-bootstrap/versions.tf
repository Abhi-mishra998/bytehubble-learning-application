terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  # ┌─────────────────────────────────────────────────────────────────────┐
  # │ Chicken-and-egg: the state bucket is CREATED by this stack.          │
  # │ Apply once with local state, then uncomment the block below and run  │
  # │   terraform init -migrate-state                                      │
  # │ to move state into S3. From that point on, state is remote + locked. │
  # └─────────────────────────────────────────────────────────────────────┘
  # backend "s3" {
  #   bucket       = "<state_bucket_name from output>"
  #   key          = "bootstrap/terraform.tfstate"
  #   region       = "ap-south-1"
  #   encrypt      = true
  #   use_lockfile = true
  # }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = var.project
      Environment = var.environment
      Owner       = var.owner
      CostCenter  = var.cost_center
      ManagedBy   = "terraform"
      Stack       = "00-bootstrap"
    }
  }
}
