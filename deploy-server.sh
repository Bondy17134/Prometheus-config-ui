#!/bin/bash
# Deployment script for netmon.2gen.com.au server
# Run this script on the server after cloning or copying the code

set -e  # Exit on any error

echo "========================================="
echo "Prometheus Config UI - Server Deployment"
echo "========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running on server
if [ ! -f "docker-compose.prod.yml" ]; then
    echo -e "${RED}Error: docker-compose.prod.yml not found${NC}"
    echo "Please run this script from the prometheus-config-ui directory"
    exit 1
fi

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${YELLOW}Docker not found. Installing Docker...${NC}"
    sudo apt update
    sudo apt install -y docker.io docker-compose
    sudo usermod -aG docker $USER
    sudo systemctl start docker
    sudo systemctl enable docker
    echo -e "${GREEN}Docker installed successfully${NC}"
    echo -e "${YELLOW}Please log out and log back in, then run this script again${NC}"
    exit 0
fi

# Check if docker-compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo -e "${YELLOW}Docker Compose not found. Installing...${NC}"
    sudo apt install -y docker-compose
    echo -e "${GREEN}Docker Compose installed${NC}"
fi

# Verify Docker works without sudo
if ! docker ps &> /dev/null; then
    echo -e "${YELLOW}Warning: Cannot run Docker without sudo${NC}"
    echo "You may need to log out and log back in after adding user to docker group"
    echo "For now, we'll use sudo..."
    DOCKER_CMD="sudo docker"
    DOCKER_COMPOSE_CMD="sudo docker-compose"
else
    DOCKER_CMD="docker"
    DOCKER_COMPOSE_CMD="docker-compose"
fi

# Check Grafana repository path
echo ""
echo "Checking Grafana repository..."
GRAFANA_PATH="/home/ubuntu/Grafana"
if [ -d "$GRAFANA_PATH" ]; then
    echo -e "${GREEN}✓ Grafana repository found at $GRAFANA_PATH${NC}"
else
    echo -e "${YELLOW}Warning: Grafana repository not found at $GRAFANA_PATH${NC}"
    read -p "Enter the path to your Grafana repository: " CUSTOM_PATH
    if [ -d "$CUSTOM_PATH" ]; then
        GRAFANA_PATH="$CUSTOM_PATH"
        echo -e "${GREEN}✓ Using Grafana repository at $GRAFANA_PATH${NC}"
        # Update docker-compose.prod.yml with custom path
        sed -i "s|/home/ubuntu/Grafana|$GRAFANA_PATH|g" docker-compose.prod.yml
    else
        echo -e "${RED}Error: Directory $CUSTOM_PATH does not exist${NC}"
        exit 1
    fi
fi

# Verify required files exist in Grafana repo
echo "Verifying Grafana configuration files..."
REQUIRED_FILES=("prometheus.yml" "node.json" "windows.json")
for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$GRAFANA_PATH/$file" ]; then
        echo -e "${GREEN}✓ $file${NC}"
    else
        echo -e "${YELLOW}⚠ $file not found (will be created if needed)${NC}"
    fi
done

# Stop existing containers if running
echo ""
echo "Stopping existing containers (if any)..."
$DOCKER_COMPOSE_CMD -f docker-compose.prod.yml down 2>/dev/null || true

# Build the application
echo ""
echo "Building Docker images..."
echo "This may take several minutes on first run..."
$DOCKER_COMPOSE_CMD -f docker-compose.prod.yml build

if [ $? -ne 0 ]; then
    echo -e "${RED}Error: Failed to build Docker images${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Build completed successfully${NC}"

# Start the application
echo ""
echo "Starting containers..."
$DOCKER_COMPOSE_CMD -f docker-compose.prod.yml up -d

if [ $? -ne 0 ]; then
    echo -e "${RED}Error: Failed to start containers${NC}"
    exit 1
fi

# Wait for containers to be healthy
echo ""
echo "Waiting for containers to start..."
sleep 5

# Check container status
echo ""
echo "Container Status:"
$DOCKER_COMPOSE_CMD -f docker-compose.prod.yml ps

# Check if containers are running
BACKEND_RUNNING=$($DOCKER_CMD ps | grep prometheus-ui-backend | wc -l)
FRONTEND_RUNNING=$($DOCKER_CMD ps | grep prometheus-ui-frontend | wc -l)

if [ $BACKEND_RUNNING -eq 0 ]; then
    echo -e "${RED}✗ Backend container is not running${NC}"
    echo "Checking backend logs:"
    $DOCKER_COMPOSE_CMD -f docker-compose.prod.yml logs backend | tail -20
    exit 1
fi

if [ $FRONTEND_RUNNING -eq 0 ]; then
    echo -e "${RED}✗ Frontend container is not running${NC}"
    echo "Checking frontend logs:"
    $DOCKER_COMPOSE_CMD -f docker-compose.prod.yml logs frontend | tail -20
    exit 1
fi

# Test backend health
echo ""
echo "Testing backend health..."
sleep 2
HEALTH_CHECK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:4000/api/health || echo "000")

if [ "$HEALTH_CHECK" = "200" ]; then
    echo -e "${GREEN}✓ Backend is healthy${NC}"
else
    echo -e "${YELLOW}⚠ Backend health check returned: $HEALTH_CHECK${NC}"
    echo "The backend might still be starting up. Check logs with:"
    echo "  docker-compose -f docker-compose.prod.yml logs backend"
fi

# Get server IP
SERVER_IP=$(hostname -I | awk '{print $1}')

# Success message
echo ""
echo "========================================="
echo -e "${GREEN}Deployment Successful!${NC}"
echo "========================================="
echo ""
echo "Application URLs:"
echo "  Frontend:  http://netmon.2gen.com.au"
echo "             http://$SERVER_IP"
echo "  Backend:   http://netmon.2gen.com.au:4000/api"
echo "             http://$SERVER_IP:4000/api"
echo ""
echo "Useful commands:"
echo "  View logs:           docker-compose -f docker-compose.prod.yml logs -f"
echo "  View backend logs:   docker-compose -f docker-compose.prod.yml logs -f backend"
echo "  View frontend logs:  docker-compose -f docker-compose.prod.yml logs -f frontend"
echo "  Restart containers:  docker-compose -f docker-compose.prod.yml restart"
echo "  Stop containers:     docker-compose -f docker-compose.prod.yml down"
echo "  Container status:    docker-compose -f docker-compose.prod.yml ps"
echo ""
echo "Next steps:"
echo "  1. Open http://netmon.2gen.com.au in your browser"
echo "  2. Test adding a Linux/Windows server"
echo "  3. Verify Git commits are being created"
echo "  4. Set up automated backups of Grafana repository"
echo ""
echo "If you encounter issues, check the logs above."
echo ""
