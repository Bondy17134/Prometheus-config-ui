#!/bin/bash
# Deployment script for Prometheus Config UI

set -e

echo "🚀 Deploying Prometheus Config UI..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Ask for Git repo path
read -p "Enter the path to your Grafana repository [/repos/Grafana]: " GIT_REPO_PATH
GIT_REPO_PATH=${GIT_REPO_PATH:-/repos/Grafana}

# Ask for server IP/domain
read -p "Enter your server IP or domain [localhost]: " SERVER_ADDRESS
SERVER_ADDRESS=${SERVER_ADDRESS:-localhost}

# Update docker-compose.yml with the values
export GIT_REPO_PATH
export SERVER_ADDRESS

echo ""
echo "📝 Configuration:"
echo "  Git Repo Path: $GIT_REPO_PATH"
echo "  Server Address: $SERVER_ADDRESS"
echo ""

# Build and start containers
echo "🔨 Building Docker images..."
docker-compose build

echo "🚀 Starting services..."
docker-compose up -d

echo ""
echo "✅ Deployment complete!"
echo ""
echo "🌐 Access the application at:"
echo "  Frontend: http://$SERVER_ADDRESS"
echo "  Backend API: http://$SERVER_ADDRESS:3000"
echo ""
echo "📊 View logs:"
echo "  docker-compose logs -f"
echo ""
echo "🛑 Stop services:"
echo "  docker-compose down"
echo ""
