# Deployment Help for Dakota

Hi Dakota,

I'm trying to deploy the Prometheus Config UI to netmon.2gen.com.au but running into SSH authentication issues with the lightsail.pem key you provided.

## Issue
The private key (lightsail.pem) appears to be valid, but the server is rejecting it during authentication. The public key fingerprint is:
```
RSA SHA256:cOb0KiLYO0sxtIuZLIVL/yKzhucoDjTUtwV+1CIBtck
```

## Request
Could you please help with one of the following options?

### Option 1: Add My Public Key to Server (Preferred)
Run this command to get my public key:
```powershell
ssh-keygen -y -f lightsail.pem
```

Then add it to the server:
```bash
# On the server
echo "THE_PUBLIC_KEY_FROM_ABOVE" >> /home/ubuntu/.ssh/authorized_keys
chmod 600 /home/ubuntu/.ssh/authorized_keys
```

### Option 2: Provide Correct SSH Key
If lightsail.pem isn't the right key for the ubuntu user, could you provide the correct private key?

### Option 3: Deploy on My Behalf
Since you have access to the server, you could deploy the application:

1. SSH to the server:
```bash
ssh ubuntu@netmon.2gen.com.au
```

2. Install Docker (if not already installed):
```bash
sudo apt update
sudo apt install -y docker.io docker-compose
sudo usermod -aG docker ubuntu
sudo systemctl start docker
```

3. Clone the repository (after I push to GitHub):
```bash
git clone https://github.com/[username]/prometheus-config-ui.git
cd prometheus-config-ui
```

4. Run the deployment script:
```bash
chmod +x deploy-server.sh
./deploy-server.sh
```

The script will:
- Verify the Grafana repository location (/home/ubuntu/Grafana)
- Build Docker images for frontend and backend
- Start the containers
- Make the app available at http://netmon.2gen.com.au

### Option 4: Grant AWS Console Access
If you prefer, you could grant me temporary access to the Lightsail instance via:
- AWS Lightsail console (browser-based SSH)
- AWS Systems Manager Session Manager

## Application Details
- **Frontend Port**: 80 (http://netmon.2gen.com.au)
- **Backend Port**: 4000 (http://netmon.2gen.com.au:4000/api)
- **Grafana Repo Path**: /home/ubuntu/Grafana
- **Required**: Docker, Docker Compose

## Questions?
Let me know which option works best for you, or if you have any questions about the deployment process.

Thanks!
