# PowerShell deployment script for Windows
Write-Host "🚀 Deploying Prometheus Config UI..." -ForegroundColor Green

# Check if Docker is installed
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Docker is not installed. Please install Docker Desktop first." -ForegroundColor Red
    Write-Host "Download from: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

# Ask for configuration
$gitRepoPath = Read-Host "Enter the path to your Grafana repository [C:/repos/Grafana]"
if ([string]::IsNullOrWhiteSpace($gitRepoPath)) {
    $gitRepoPath = "C:/repos/Grafana"
}

$serverAddress = Read-Host "Enter your server IP or domain [localhost]"
if ([string]::IsNullOrWhiteSpace($serverAddress)) {
    $serverAddress = "localhost"
}

Write-Host ""
Write-Host "📝 Configuration:" -ForegroundColor Cyan
Write-Host "  Git Repo Path: $gitRepoPath" -ForegroundColor White
Write-Host "  Server Address: $serverAddress" -ForegroundColor White
Write-Host ""

# Set environment variables
$env:GIT_REPO_PATH = $gitRepoPath
$env:SERVER_ADDRESS = $serverAddress

# Build and start containers
Write-Host "🔨 Building Docker images..." -ForegroundColor Yellow
docker-compose build

Write-Host "🚀 Starting services..." -ForegroundColor Yellow
docker-compose up -d

Write-Host ""
Write-Host "✅ Deployment complete!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Access the application at:" -ForegroundColor Cyan
Write-Host "  Frontend: http://$serverAddress" -ForegroundColor White
Write-Host "  Backend API: http://$serverAddress:3000" -ForegroundColor White
Write-Host ""
Write-Host "📊 View logs:" -ForegroundColor Cyan
Write-Host "  docker-compose logs -f" -ForegroundColor White
Write-Host ""
Write-Host "🛑 Stop services:" -ForegroundColor Cyan
Write-Host "  docker-compose down" -ForegroundColor White
Write-Host ""
