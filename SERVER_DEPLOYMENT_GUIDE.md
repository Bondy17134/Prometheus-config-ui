# Server Deployment Guide - netmon.2gen.com.au

This guide will walk you through deploying the Prometheus Config UI to your production server.

## Prerequisites

You have received:
- SSH private key: `lightsail.pem`
- SSH command: `ssh -i lightsail.pem ubuntu@netmon.2gen.com.au`
- Server domain: `netmon.2gen.com.au`

## Step 1: Secure Your SSH Key

### On Windows (PowerShell)
```powershell
# Move the key to a safe location
Move-Item -Path ".\lightsail.pem" -Destination "$env:USERPROFILE\.ssh\lightsail.pem"

# Set proper permissions (right-click file > Properties > Security > Advanced)
# Remove all users except yourself and SYSTEM
```

### On Linux/Mac
```bash
# Move the key to SSH directory
mv lightsail.pem ~/.ssh/lightsail.pem

# Set proper permissions (very important!)
chmod 400 ~/.ssh/lightsail.pem
```

## Step 2: Test SSH Connection

```bash
# From Windows (PowerShell), Linux, or Mac
ssh -i ~/.ssh/lightsail.pem ubuntu@netmon.2gen.com.au
# Or on Windows: ssh -i %USERPROFILE%\.ssh\lightsail.pem ubuntu@netmon.2gen.com.au
```

If successful, you should see the Ubuntu server prompt:
```
ubuntu@netmon:~$
```

## Step 3: Install Docker on the Server

Once connected to the server via SSH, run these commands:

```bash
# Update package list
sudo apt update

# Install Docker and Docker Compose
sudo apt install -y docker.io docker-compose

# Add ubuntu user to docker group (so you don't need sudo)
sudo usermod -aG docker ubuntu

# Start Docker service
sudo systemctl start docker
sudo systemctl enable docker

# Verify installation
docker --version
docker-compose --version

# IMPORTANT: Log out and log back in for group changes to take effect
exit
```

Then reconnect:
```bash
ssh -i ~/.ssh/lightsail.pem ubuntu@netmon.2gen.com.au
```

Test Docker without sudo:
```bash
docker ps
```

## Step 4: Verify Grafana Repository Location

The application needs access to your Grafana configuration repository. Check where it's located:

```bash
ls -la /home/ubuntu/Grafana
```

You should see files like:
- `prometheus.yml`
- `node.json`
- `windows.json`
- etc.

If the Grafana repo is in a different location, note the path - you'll need it later.

## Step 5: Deploy the Application

### Option A: Deploy via Git (Recommended)

#### 5A.1: Push code to GitHub first

On your local machine (Windows), complete the GitHub push:

1. Create a new repository on GitHub (e.g., `prometheus-config-ui`)
2. Copy the repository URL (e.g., `https://github.com/yourusername/prometheus-config-ui.git`)
3. Push your code:

```powershell
cd C:\repos\prometheus-config-ui
git remote add origin https://github.com/yourusername/prometheus-config-ui.git
git branch -M main
git push -u origin main
```

#### 5A.2: Clone on the server

Back on the server (SSH session):

```bash
# Navigate to home directory
cd ~

# Clone the repository
git clone https://github.com/yourusername/prometheus-config-ui.git

# Navigate into the project
cd prometheus-config-ui
```

### Option B: Deploy via SCP (Alternative)

If you prefer to copy files directly without GitHub:

From your local Windows machine (PowerShell):

```powershell
# Navigate to your project
cd C:\repos\prometheus-config-ui

# Copy entire project to server
scp -i $env:USERPROFILE\.ssh\lightsail.pem -r . ubuntu@netmon.2gen.com.au:~/prometheus-config-ui
```

Then on the server:
```bash
cd ~/prometheus-config-ui
```

## Step 6: Configure Production Environment

On the server, verify the production configuration:

```bash
# Check the docker-compose.prod.yml file
cat docker-compose.prod.yml
```

Make sure these settings are correct:
- `GIT_REPO_PATH=/home/ubuntu/Grafana` (or your actual Grafana repo path)
- `VITE_API_URL=http://netmon.2gen.com.au:4000/api`
- `CORS_ORIGINS=http://netmon.2gen.com.au,http://localhost`

If you need to change the Grafana repo path:

```bash
nano docker-compose.prod.yml
# Edit line 19: - /home/ubuntu/Grafana:/grafana-repo
# Change to your actual path
# Press Ctrl+X, then Y, then Enter to save
```

## Step 7: Build and Start the Application

```bash
# Build the Docker images
docker-compose -f docker-compose.prod.yml build

# Start the containers
docker-compose -f docker-compose.prod.yml up -d

# Check that containers are running
docker-compose -f docker-compose.prod.yml ps
```

You should see:
```
NAME                          STATUS              PORTS
prometheus-ui-backend         Up                  0.0.0.0:4000->4000/tcp
prometheus-ui-frontend        Up                  0.0.0.0:80->80/tcp
```

## Step 8: View Logs (Troubleshooting)

```bash
# View all logs
docker-compose -f docker-compose.prod.yml logs

# View backend logs only
docker-compose -f docker-compose.prod.yml logs backend

# View frontend logs only
docker-compose -f docker-compose.prod.yml logs frontend

# Follow logs in real-time
docker-compose -f docker-compose.prod.yml logs -f
```

## Step 9: Access Your Application

Open a web browser and navigate to:
- **Frontend**: http://netmon.2gen.com.au
- **Backend API**: http://netmon.2gen.com.au:4000/api/health

You should see the Prometheus Config UI dashboard!

## Step 10: Verify Functionality

Test the following:
1. Dashboard loads and shows current jobs/targets
2. Add a new Linux server target
3. Check that `node.json` in your Grafana repo is updated
4. Verify Git commit was created (check GitHub or run `git log` in Grafana repo)

## Common Issues & Solutions

### Issue: Can't connect to SSH
**Solution**:
- Check key permissions: `ls -l ~/.ssh/lightsail.pem` should show `-r--------`
- Verify key path in SSH command
- Check if server firewall allows SSH (port 22)

### Issue: Docker commands require sudo
**Solution**:
- Make sure you logged out and back in after adding user to docker group
- Run: `groups` to verify 'docker' is listed

### Issue: Port 4000 or 80 already in use
**Solution**:
```bash
# Check what's using the ports
sudo netstat -tlnp | grep :4000
sudo netstat -tlnp | grep :80

# Stop conflicting services or change ports in docker-compose.prod.yml
```

### Issue: Frontend loads but can't connect to backend
**Solution**:
- Check CORS settings in docker-compose.prod.yml
- Verify backend is running: `docker-compose -f docker-compose.prod.yml logs backend`
- Test backend directly: `curl http://netmon.2gen.com.au:4000/api/health`

### Issue: Backend can't access Grafana repository
**Solution**:
- Verify path: `docker-compose -f docker-compose.prod.yml exec backend ls -la /grafana-repo`
- Check docker-compose.prod.yml volume mapping
- Ensure `/home/ubuntu/Grafana` exists and has correct permissions

### Issue: Git commits not working
**Solution**:
```bash
# Check Git configuration inside container
docker-compose -f docker-compose.prod.yml exec backend git config --global user.name
docker-compose -f docker-compose.prod.yml exec backend git config --global user.email

# Check SSH keys for Git push
docker-compose -f docker-compose.prod.yml exec backend ls -la /root/.ssh
```

## Updating the Application

When you make changes to the code:

### Method 1: Via Git
```bash
# On server
cd ~/prometheus-config-ui
git pull origin main
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d
```

### Method 2: Via SCP
```powershell
# On local machine
scp -i $env:USERPROFILE\.ssh\lightsail.pem -r . ubuntu@netmon.2gen.com.au:~/prometheus-config-ui
```

Then on server:
```bash
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d
```

## Stopping the Application

```bash
# Stop containers
docker-compose -f docker-compose.prod.yml down

# Stop and remove volumes
docker-compose -f docker-compose.prod.yml down -v
```

## Monitoring

```bash
# Check container status
docker-compose -f docker-compose.prod.yml ps

# Check resource usage
docker stats

# View recent logs
docker-compose -f docker-compose.prod.yml logs --tail=100
```

## Next Steps

Once deployed successfully:
1. Test all workflows (Linux, Windows, Blackbox)
2. Verify Git integration is working
3. Set up automated backups of Grafana repository
4. Consider setting up SSL/HTTPS with Let's Encrypt
5. Configure firewall rules (UFW) to only allow necessary ports

## Support

If you encounter issues:
1. Check logs: `docker-compose -f docker-compose.prod.yml logs`
2. Verify environment variables are set correctly
3. Check that Grafana repository path is accessible
4. Ensure Docker has proper permissions

For additional help, refer to:
- Main DEPLOYMENT.md file
- Docker documentation
- FastAPI documentation
- React/Vite documentation
