# Deployment Guide for Dakota

Hi Dakota,

I need your help deploying the Prometheus Configuration UI to the netmon.2gen.com.au server. Here's everything you need to know.

## What is This Application?

A web-based interface for managing Prometheus monitoring configurations without manually editing YAML files. It allows users to add/edit/delete monitoring targets through a user-friendly UI.

## Current Server Status

**Server**: netmon.2gen.com.au (13.238.54.224)
**Instance**: ip-172-26-6-147 (AWS Lightsail)

**What's Running**:
- ✅ Prometheus (port 9090) - working fine
- ✅ Some web app on port 3000 (different application)
- ❌ Prometheus Config UI - **NOT DEPLOYED YET** (will use port 80 for frontend, 4000 for backend)

**What's Blocked**:
- ❌ Port 80 (HTTP) - firewall blocking web traffic
- ❌ Port 443 (HTTPS) - firewall blocking secure web traffic

## Step-by-Step Deployment Instructions

### Step 1: Open Firewall Ports in AWS Lightsail

1. Go to **AWS Lightsail Console**
2. Select the instance: **ip-172-26-6-147**
3. Click on the **Networking** tab
4. Under **Firewall**, click **Add rule** and add these:
   - **HTTP**: Port 80, Source: 0.0.0.0/0 (All IPv4)
   - **HTTPS**: Port 443, Source: 0.0.0.0/0 (All IPv4)
   - **SSH**: Port 22, Source: 0.0.0.0/0 (for GitHub Actions deployment)

### Step 2: Connect to the Server

**Option A: Browser-Based SSH (Easiest)**
1. In AWS Lightsail Console
2. Click the instance **ip-172-26-6-147**
3. Click **Connect using SSH** button
4. Terminal opens in browser

**Option B: SSH from Terminal**
```bash
ssh -i /path/to/lightsail.pem admin@13.238.54.224
```

### Step 3: Install Docker (If Not Already Installed)

```bash
# Check if Docker is installed
docker --version

# If not installed, run:
sudo apt update
sudo apt install -y docker.io docker-compose git
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker $USER

# Log out and back in for group changes to take effect
```

### Step 4: Clone the Repository

```bash
# Navigate to home directory
cd ~

# Clone the repository
git clone https://github.com/YOUR_GITHUB_USERNAME/prometheus-config-ui.git

# Or if already cloned, update it
cd ~/prometheus-config-ui
git pull origin main
```

### Step 5: Configure Environment Variables

```bash
cd ~/prometheus-config-ui/backend

# Create .env file
cat > .env << 'EOF'
# Git repository path (where Prometheus configs are stored)
GIT_REPO_PATH=/home/admin/Grafana

# Git user info (for commits)
GIT_USER_NAME=Prometheus Config UI
GIT_USER_EMAIL=prometheus-ui@2gen.com.au

# API Configuration
API_HOST=0.0.0.0
API_PORT=4000
API_RELOAD=True

# Prometheus URL for reloading config
PROMETHEUS_URL=http://localhost:9090
EOF
```

### Step 6: Verify Grafana Repository Location

```bash
# Check if Grafana repo exists
ls -la ~/Grafana

# If it doesn't exist at ~/Grafana, find it:
find ~ -name "prometheus.yml" -type f

# Update the GIT_REPO_PATH in .env file to the correct path
```

### Step 7: Deploy with Docker Compose

```bash
cd ~/prometheus-config-ui

# Build and start containers
sudo docker-compose up -d --build

# Check if containers are running
sudo docker ps

# You should see:
# - prometheus-ui-frontend (port 80)
# - prometheus-ui-backend (port 4000)
```

### Step 8: Check Logs (If There Are Issues)

```bash
# View all logs
sudo docker-compose logs

# View specific service logs
sudo docker-compose logs frontend
sudo docker-compose logs backend

# Follow logs in real-time
sudo docker-compose logs -f
```

### Step 9: Test the Application

```bash
# From the server, test the backend
curl http://localhost:4000/api/health

# Test the frontend
curl http://localhost:80

# From your computer, test the public URL
# Open browser: http://netmon.2gen.com.au
```

### Step 10: Set Up GitHub Actions for Auto-Deployment (Optional)

**Add GitHub Secrets**:

1. Go to GitHub repository → Settings → Secrets and variables → Actions
2. Add these secrets:
   - `SERVER_HOST`: `13.238.54.224`
   - `SERVER_USER`: `admin`
   - `SSH_PRIVATE_KEY`: (paste the contents of lightsail.pem)

Now whenever code is pushed to the `main` branch, it will automatically deploy!

## Troubleshooting

### Issue: Port 80 already in use

```bash
# Check what's using port 80
sudo netstat -tulpn | grep :80

# If nginx or apache is running, stop it
sudo systemctl stop nginx
# or
sudo systemctl stop apache2
```

### Issue: Docker permission denied

```bash
# Add user to docker group
sudo usermod -aG docker $USER

# Log out and back in
exit
# Then SSH back in
```

### Issue: Can't find Grafana repository

```bash
# Search for Prometheus config files
sudo find / -name "prometheus.yml" 2>/dev/null

# Update .env file with the correct path
```

### Issue: Backend can't connect to Prometheus

```bash
# Check if Prometheus is running
sudo systemctl status prometheus
# or
sudo docker ps | grep prometheus

# Test Prometheus API
curl http://localhost:9090/api/v1/status/config
```

## Application Architecture

```
Internet (Users)
    ↓
Port 80/443 (Firewall - NEEDS TO BE OPENED)
    ↓
Nginx/Frontend Container (React App)
    ↓
Backend Container (FastAPI) → Prometheus (port 9090)
    ↓
Git Repository (/home/admin/Grafana)
    ↓
Prometheus Config Files (prometheus.yml, node.json, etc.)
```

## Expected Result

After deployment:
- **http://netmon.2gen.com.au** → Prometheus Config UI (Web Interface)
- **http://netmon.2gen.com.au:9090** → Prometheus (Existing, unchanged)

## Files to Check on Server

- `/home/admin/prometheus-config-ui/` - Application code
- `/home/admin/Grafana/` - Prometheus config files (verify this path!)
- `docker-compose.yml` - Container orchestration
- `backend/.env` - Backend configuration

## Questions?

If you run into any issues, please send me:
1. Output of `sudo docker-compose logs`
2. Output of `sudo docker ps`
3. The exact error message you're seeing

Thanks for your help!

---

**Quick Commands Reference**:
```bash
# Start application
cd ~/prometheus-config-ui && sudo docker-compose up -d

# Stop application
cd ~/prometheus-config-ui && sudo docker-compose down

# Restart application
cd ~/prometheus-config-ui && sudo docker-compose restart

# View logs
cd ~/prometheus-config-ui && sudo docker-compose logs -f

# Update application (pull latest code and rebuild)
cd ~/prometheus-config-ui && git pull && sudo docker-compose up -d --build
```
