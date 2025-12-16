# Deployment Guide

This guide covers different deployment options for the Prometheus Config UI.

## Option 1: Docker Deployment (Recommended)

### Prerequisites
- Docker and Docker Compose installed on the server
- Git access configured on the server
- Grafana repo accessible at the path specified

### Steps

1. **Update Environment Variables**

   Edit `docker-compose.yml` and update:
   ```yaml
   environment:
     - CORS_ORIGINS=http://your-server-ip,http://your-domain.com
   volumes:
     - /path/to/grafana/repo:/grafana-repo
   ```

2. **Build and Start**
   ```bash
   docker-compose up -d
   ```

3. **Access the UI**
   - Frontend: http://your-server-ip
   - Backend API: http://your-server-ip:3000

4. **View Logs**
   ```bash
   docker-compose logs -f
   ```

5. **Stop Services**
   ```bash
   docker-compose down
   ```

### Update Deployment
```bash
docker-compose down
docker-compose build
docker-compose up -d
```

---

## Option 2: Server Deployment (Windows Server)

### Backend Setup

1. **Install Python 3.11+**
   Download from python.org

2. **Install Dependencies**
   ```powershell
   cd c:\repos\prometheus-config-ui\backend
   pip install -r requirements.txt
   ```

3. **Create Windows Service**
   Use NSSM (Non-Sucking Service Manager):
   ```powershell
   nssm install PrometheusConfigUIBackend "C:\Python311\python.exe" "C:\repos\prometheus-config-ui\backend\run.py"
   nssm set PrometheusConfigUIBackend AppDirectory "C:\repos\prometheus-config-ui\backend"
   nssm start PrometheusConfigUIBackend
   ```

### Frontend Setup

1. **Build Frontend**
   ```powershell
   cd c:\repos\prometheus-config-ui\frontend
   npm install
   npm run build
   ```

2. **Configure IIS**
   - Create new website in IIS
   - Point to `c:\repos\prometheus-config-ui\frontend\dist`
   - Add URL Rewrite rule for SPA routing
   - Update API URL in environment

---

## Option 3: Cloud Deployment

### Deploy to Render.com (Free Tier Available)

1. **Push code to GitHub**
   ```bash
   git push origin main
   ```

2. **Create Render Account**
   - Go to render.com
   - Sign up with GitHub

3. **Deploy Backend**
   - Click "New Web Service"
   - Connect to your repo
   - Select `backend` folder
   - Build command: `pip install -r requirements.txt`
   - Start command: `python run.py`

4. **Deploy Frontend**
   - Click "New Static Site"
   - Connect to your repo
   - Select `frontend` folder
   - Build command: `npm install && npm run build`
   - Publish directory: `dist`

5. **Update Environment Variables**
   - In frontend service, set `VITE_API_URL` to backend URL
   - In backend service, set `CORS_ORIGINS` to frontend URL

---

## Option 4: Linux Server Deployment

### Backend with systemd

1. **Create systemd service**
   ```bash
   sudo nano /etc/systemd/system/prometheus-ui-backend.service
   ```

   ```ini
   [Unit]
   Description=Prometheus Config UI Backend
   After=network.target

   [Service]
   Type=simple
   User=prometheus
   WorkingDirectory=/opt/prometheus-config-ui/backend
   Environment="PATH=/usr/local/bin"
   ExecStart=/usr/bin/python3 /opt/prometheus-config-ui/backend/run.py
   Restart=always

   [Install]
   WantedBy=multi-user.target
   ```

2. **Start service**
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable prometheus-ui-backend
   sudo systemctl start prometheus-ui-backend
   ```

### Frontend with nginx

1. **Build frontend**
   ```bash
   cd /opt/prometheus-config-ui/frontend
   npm install
   npm run build
   ```

2. **Configure nginx**
   ```bash
   sudo nano /etc/nginx/sites-available/prometheus-ui
   ```

   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       root /opt/prometheus-config-ui/frontend/dist;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }

       location /api {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

3. **Enable site**
   ```bash
   sudo ln -s /etc/nginx/sites-available/prometheus-ui /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

---

## Security Considerations

### Production Checklist

- [ ] Enable HTTPS (use Let's Encrypt)
- [ ] Set up authentication (add to future roadmap)
- [ ] Configure firewall rules
- [ ] Enable promtool validation
- [ ] Set up backup for configuration files
- [ ] Configure Git SSH keys properly
- [ ] Restrict CORS origins to specific domains
- [ ] Set up monitoring for the UI itself
- [ ] Regular security updates

### Environment Variables

Create `.env` files for each environment:

**Backend `.env`:**
```env
GIT_REPO_PATH=/path/to/grafana
GIT_USER_NAME=Prometheus UI
GIT_USER_EMAIL=prometheus-ui@company.com
API_HOST=0.0.0.0
API_PORT=3000
CORS_ORIGINS=https://your-domain.com
```

**Frontend `.env.production`:**
```env
VITE_API_URL=https://your-domain.com/api
```

---

## Troubleshooting

### Backend not starting
```bash
# Check logs
docker-compose logs backend

# Check if port is in use
netstat -ano | findstr :3000

# Verify Git access
git -C /path/to/grafana status
```

### Frontend can't connect to backend
- Check CORS settings in backend
- Verify API URL in frontend environment
- Check network/firewall rules

### Git operations failing
- Ensure SSH keys are configured
- Check file permissions on Git repo
- Verify Git user configuration

---

## Next Steps

After deployment, consider:
1. Setting up SSL/TLS certificates
2. Implementing authentication
3. Adding monitoring for the UI application
4. Creating automated backups
5. Setting up CI/CD pipeline
