output "state_bucket_name" {
  description = "S3 bucket holding Terraform state. Use in the 10-app backend config."
  value       = aws_s3_bucket.tfstate.bucket
}

output "ecr_repository_url" {
  description = "ECR repository URL for the app image."
  value       = aws_ecr_repository.app.repository_url
}

output "ecr_repository_name" {
  value = aws_ecr_repository.app.name
}

output "deploy_role_arn" {
  description = "IAM role ARN that GitHub Actions assumes via OIDC."
  value       = aws_iam_role.deploy.arn
}

output "aws_account_id" {
  value     = data.aws_caller_identity.current.account_id
  sensitive = true
}
