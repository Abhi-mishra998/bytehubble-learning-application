variable "aws_region" {
  description = "AWS region. Hard-locked to ap-south-1."
  type        = string
  default     = "ap-south-1"

  validation {
    condition     = var.aws_region == "ap-south-1"
    error_message = "This project is region-locked to ap-south-1 (Mumbai). Refusing to proceed."
  }
}

variable "project" {
  type    = string
  default = "bytehubble-ai-learning"
}

variable "environment" {
  type    = string
  default = "demo"
}

variable "owner" {
  type        = string
  description = "Owning person/team. Used in tags, not in resource names."
  default     = "abhi-mishra"
}

variable "cost_center" {
  type    = string
  default = "demo"
}

variable "github_owner" {
  type        = string
  description = "GitHub org or user that owns the repo (used in the OIDC trust condition)."
  default     = "Abhi-mishra998"
}

variable "github_repo" {
  type        = string
  description = "GitHub repository name (used in the OIDC trust condition)."
  default     = "bytehubble-learning-application"
}

variable "github_branches" {
  type        = list(string)
  description = "Branches allowed to assume the deploy role."
  default     = ["main"]
}
