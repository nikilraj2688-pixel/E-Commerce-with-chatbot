param(
  [Parameter(Mandatory=$true)][string]$AccountId,
  [string]$Region = "us-east-1",
  [string]$RepoName = "shopmate-assistant"
)

$EcrUri = "$AccountId.dkr.ecr.$Region.amazonaws.com/$RepoName"

Write-Host "Logging in to Amazon ECR ($Region)..."
aws ecr get-login-password --region $Region | docker login --username AWS --password-stdin "$AccountId.dkr.ecr.$Region.amazonaws.com"

Write-Host "Building Docker image..."
docker build -t "$RepoName:latest" .

Write-Host "Tagging and pushing to $EcrUri:latest..."
docker tag "$RepoName:latest" "$EcrUri:latest"
docker push "$EcrUri:latest"

Write-Host "Done! Image pushed to $EcrUri:latest"
