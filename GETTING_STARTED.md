# Getting Started with Prometheus Configuration UI

A step-by-step guide to run and test the application.

## Prerequisites

- Node.js 18+ and npm
- Python 3.10+
- Git
- Your Grafana repository at `C:\repos\Grafana`

## Quick Start

### 1. Start the Backend

Open a terminal and run:

```bash
cd c:\repos\prometheus-config-ui\backend
python run.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:3000 (Press CTRL+C to quit)
INFO:     Application startup complete.
```

The backend API is now running at **http://localhost:3000**

API Documentation: **http://localhost:3000/docs**

---

### 2. Start the Frontend

Open a **second terminal** and run:

```bash
cd c:\repos\prometheus-config-ui\frontend
npm run dev
```

You should see:
```
VITE v7.3.0  ready in 2279 ms
➜  Local:   http://localhost:5173/
```

The frontend is now running at **http://localhost:5173**

---

### 3. Open Your Browser

Go to: **http://localhost:5173**

You should see the Prometheus Configuration Manager dashboard!

---

## Testing the "Add Linux Server" Workflow

### Step 1: Click "Add Linux Server"

From the dashboard, click the **"Add Linux Server"** card under Quick Actions.

### Step 2: Fill Out the Form

**Server Details:**
- **Hostname**: `test-server-01`
- **Client Name**: `TestClient`
- **IP Address**: `192.168.1.50`
- **Port**: `9100` (default)

Click **Next**

### Step 3: Review

Verify the information looks correct, then click **Submit**

### Step 4: Success!

You should see:
- ✅ Success message with green checkmark
- The configuration has been committed to Git
- GitHub Actions will deploy automatically

### Step 5: Verify in Git

Check your Grafana repository:

```bash
cd c:\repos\Grafana
git log -1
```

You should see a commit like:
```
Add Node Exporter target: test-server-01 (192.168.1.50:9100)

🤖 Generated with Prometheus Config UI
```

Check the file:
```bash
cat node.json
```

You should see your new target added!

---

## What's Working Now

✅ **Frontend**
- React + TypeScript + Material-UI
- Dashboard with summary
- "Add Linux Server" workflow with 3-step wizard
- Form validation (Zod)
- Success/error feedback

✅ **Backend**
- FastAPI + Python
- Read Prometheus configuration
- Add/Delete Node Exporter targets
- Add/Delete Windows Exporter targets
- Add/Delete Blackbox ICMP targets
- Promtool validation (if installed)
- Git commit and push automation

✅ **Integration**
- Frontend → Backend API
- Backend → Git Repository
- Git → GitHub Actions (automatic deployment)

---

## API Endpoints

You can test the API directly:

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Get Configuration Summary
```bash
curl http://localhost:3000/api/config/summary
```

### Get All Node Targets
```bash
curl http://localhost:3000/api/targets/node
```

### Add Node Target (via API)
```bash
curl -X POST http://localhost:3000/api/targets/node \
  -H "Content-Type: application/json" \
  -d '{
    "hostname": "api-test-server",
    "ip_address": "192.168.1.99",
    "port": 9100,
    "client": "APITest"
  }'
```

---

## Troubleshooting

### Frontend Won't Start

**Error**: `npm: command not found`
- Install Node.js from https://nodejs.org/

**Error**: `Cannot find module`
- Run: `cd frontend && npm install`

### Backend Won't Start

**Error**: `No module named 'src'`
- Use `python run.py` instead of `python src/main.py`

**Error**: `ModuleNotFoundError: No module named 'fastapi'`
- Run: `cd backend && pip install -r requirements.txt`

**Error**: `Git repository not found`
- Update `.env` file with correct path:
  ```
  GIT_REPO_PATH=C:/repos/Grafana
  ```

### CORS Errors in Browser

Make sure backend `.env` has:
```
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

Restart the backend after changing `.env`

### Dashboard Shows No Data

1. Check backend is running: `curl http://localhost:3000/api/health`
2. Check frontend API URL in `frontend/.env`:
   ```
   VITE_API_URL=http://localhost:3000/api
   ```
3. Restart frontend after changing `.env`

---

## Next Steps

Now that everything is working, you can:

1. **Add More Workflows**
   - Windows Server workflow
   - Blackbox ICMP workflow
   - 3CX workflow
   - Fortigate workflow

2. **Enhance the Dashboard**
   - Display real-time data
   - Recent changes widget
   - Target health status

3. **Add Features**
   - Edit existing targets
   - Bulk import from CSV
   - Target templates
   - User authentication

4. **Deploy to Production**
   - Docker containers
   - Nginx reverse proxy
   - HTTPS with SSL
   - Systemd service

---

## Directory Structure

```
prometheus-config-ui/
├── frontend/           # React application
│   ├── src/
│   │   ├── features/workflows/
│   │   │   └── AddLinuxServer.tsx  ← New workflow!
│   │   └── ...
│   └── package.json
│
├── backend/            # FastAPI application
│   ├── src/
│   │   ├── api/routes/
│   │   │   └── targets.py          ← API endpoints
│   │   ├── services/
│   │   │   ├── config/             ← Config parsers
│   │   │   ├── git/                ← Git operations
│   │   │   └── validation/         ← Promtool
│   │   └── main.py
│   ├── run.py
│   └── requirements.txt
│
└── GETTING_STARTED.md  ← This file
```

---

## Support

If you encounter issues:

1. Check the terminal output for error messages
2. Review this troubleshooting guide
3. Check the browser console (F12) for frontend errors
4. Test API endpoints directly with curl
5. Verify Git repository path is correct

Enjoy your new Prometheus Configuration UI! 🎉
