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
  description = "Owning person/team. Used in tags only."
  default     = "abhi-mishra"
}

variable "cost_center" {
  type    = string
  default = "demo"
}

variable "image_uri" {
  type        = string
  description = "Full ECR image URI including tag, e.g. 123.dkr.ecr.ap-south-1.amazonaws.com/bytehubble-ai-learning:abc1234"
}

variable "container_port" {
  type    = number
  default = 8080
}

variable "cpu" {
  type    = number
  default = 256 # 0.25 vCPU
}

variable "memory" {
  type    = number
  default = 512 # 0.5 GB
}

variable "desired_count" {
  type    = number
  default = 1
}

variable "vpc_cidr" {
  type    = string
  default = "10.42.0.0/16"
}
