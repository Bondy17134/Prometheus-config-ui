#!/bin/bash

# Setup Git Authentication for Prometheus UI
# This script configures one-time HTTPS authentication with GitHub

echo "🔐 Git Authentication Setup for Prometheus UI"
echo "=============================================="
echo ""

# Get repository information
read -p "Enter your GitHub repository URL (e.g., https://github.com/username/repo.git): " REPO_URL

if [ -z "$REPO_URL" ]; then
    echo "❌ Repository URL is required"
    exit 1
fi

echo ""
echo "📝 You'll need a GitHub Personal Access Token (PAT)"
echo "   Create one at: https://github.com/settings/tokens"
echo "   Required scope: 'repo' (Full control of private repositories)"
echo ""

read -p "Enter your GitHub username: " GH_USERNAME
read -sp "Enter your GitHub Personal Access Token: " GH_TOKEN
echo ""

if [ -z "$GH_USERNAME" ] || [ -z "$GH_TOKEN" ]; then
    echo "❌ Username and token are required"
    exit 1
fi

echo ""
echo "🔧 Configuring Git..."

# Navigate to repository
cd /etc/prometheus || exit 1

# Set remote URL to HTTPS
echo "📡 Setting remote URL..."
sudo git remote set-url origin "$REPO_URL"

# Configure credential helper
echo "💾 Configuring credential storage..."
sudo git config --global credential.helper store

# Store credentials
echo "🔑 Storing credentials..."
sudo bash -c "echo 'https://${GH_USERNAME}:${GH_TOKEN}@github.com' > /root/.git-credentials"
sudo chmod 600 /root/.git-credentials

# Test the configuration
echo "✅ Testing configuration..."
if sudo git pull; then
    echo ""
    echo "✅ Success! Git authentication is configured."
    echo ""
    echo "📋 Next steps:"
    echo "   1. Commit and push the docker-compose.yml changes from your local machine"
    echo "   2. On the server, pull the latest changes and restart Docker:"
    echo "      cd /home/admin/prometheus-config-ui"
    echo "      sudo git pull"
    echo "      sudo docker-compose down"
    echo "      sudo docker-compose up -d"
    echo ""
    echo "🎉 After restart, the UI will automatically push to GitHub when you add targets!"
else
    echo ""
    echo "❌ Git pull failed. Please check your credentials and repository URL."
    exit 1
fi
