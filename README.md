# Prometheus Configuration UI 

A web-based interface for managing Prometheus configurations without editing YAML files manually.

## Project Overview (Hello Brother!)

This application allows non-technical users to manage Prometheus monitoring configurations through an intuitive web interface. It eliminates the need for SSH access and manual YAML editing while maintaining configuration safety through multiple validation layers.

## Architecture

```
[React Frontend] <--HTTPS--> [FastAPI Backend] <---> [Git Repository]
                                    |                      |
                                    v                      v
                              [Promtool]            [GitHub Actions]
                              [Validator]           [Auto-Deploy]
```

## Project Structure

```
prometheus-config-ui/
├── frontend/                  # React + TypeScript + Vite
│   ├── src/
│   │   ├── api/              # API client and types
│   │   ├── components/       # Reusable UI components
│   │   ├── features/         # Feature modules (dashboard, workflows)
│   │   ├── hooks/            # Custom React hooks
│   │   └── utils/            # Utility functions
│   ├── package.json
│   └── README.md
│
├── backend/                   # FastAPI (Python) - Coming Soon
│   ├── src/
│   │   ├── api/              # API routes
│   │   ├── services/         # Business logic
│   │   └── models/           # Data models
│   └── requirements.txt
│
└── README.md                  # This file
```

## Features

### Phase 1: Foundation (✅ Complete)

- ✅ Frontend project setup with React + TypeScript + Vite
- ✅ Material-UI component library integration
- ✅ API client with Axios
- ✅ Dashboard with navigation
- ✅ Basic routing structure

### Phase 2: Backend & Validation (Coming Next)

- Backend API with FastAPI
- YAML/JSON configuration parsing
- Promtool validation integration
- Git operations (pull, commit, push)

### Phase 3: Target Management

- Add Linux Server workflow
- Add Windows Server workflow
- Add Blackbox (ICMP) target workflow
- Add 3CX target workflow
- Add Fortigate target workflow

## Quick Start

### Frontend Development

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`

### Backend Development (Coming Soon)

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn src.main:app --reload
```

The backend API will be available at `http://localhost:3000`

## Technology Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Material-UI** - Component library
- **React Hook Form + Zod** - Form validation
- **React Query** - Server state management
- **React Router** - Routing
- **Axios** - HTTP client

### Backend (Planned)
- **FastAPI** - Python web framework
- **Pydantic** - Data validation
- **PyYAML** - YAML parsing
- **GitPython** - Git operations
- **Promtool** - Configuration validation

### Deployment
- **Docker + Docker Compose** - Development environment
- **Nginx** - Reverse proxy (production)
- **systemd** - Process management (production)

## Configuration Files

The application manages these Prometheus configuration files:

- `prometheus.yml` - Main Prometheus configuration
- `node.json` - Linux server targets (Node Exporter)
- `windows.json` - Windows server targets
- `3cx.json` - 3CX phone system targets
- `3cx_detailed.json` - Detailed 3CX metrics
- `fortigate.json` - Fortigate firewall targets
- `blackbox.yml` - Blackbox exporter configuration

## Workflow Types

1. **Add Linux Server** - Add Node Exporter targets
2. **Add Windows Server** - Add Windows Exporter targets
3. **Add Internet Link** - Add Blackbox ICMP probes
4. **Add 3CX Server** - Add 3CX phone system monitoring
5. **Add Fortigate** - Add Fortigate firewall monitoring

## Safety Features

- **Multi-layer validation**: Client-side, API schema, promtool
- **Git as source of truth**: All changes versioned
- **GitHub Actions integration**: Automated deployment pipeline
- **Rollback capability**: Revert failed changes
- **No invalid configs**: Validation before commit

## Development Status

**Current Status**: ✅ MVP Complete!

**Completed Features**:
- ✅ Backend API with FastAPI
- ✅ YAML/JSON parsers with ruamel.yaml
- ✅ Git integration with automated commits
- ✅ Add Linux Server workflow
- ✅ Add Windows Server workflow
- ✅ Add Blackbox ICMP workflow
- ✅ View/Edit/Delete targets
- ✅ Search and filter functionality

## Deployment

### Quick Deploy with Docker

**Windows:**
```powershell
.\deploy.ps1
```

**Linux/Mac:**
```bash
chmod +x deploy.sh
./deploy.sh
```

Access at: `http://your-server-ip`

### Manual Docker Deployment

```bash
docker-compose up -d
```

View logs: `docker-compose logs -f`

Stop services: `docker-compose down`

### Deployment Options

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions on:
- Docker deployment
- Windows Server with IIS
- Linux Server with nginx
- Cloud platforms (Render, Railway, Fly.io)

## Documentation

- [Frontend README](frontend/README.md) - Frontend development guide
- [Implementation Plan](.claude/plans/encapsulated-sleeping-crown.md) - Detailed implementation plan

## Contributing

Refer to the implementation plan for detailed development guidelines and architecture decisions.

## License

Internal use only - 2Gen Company
