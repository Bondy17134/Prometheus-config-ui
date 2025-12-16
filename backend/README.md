# Prometheus Configuration UI - Backend

FastAPI-based backend API for managing Prometheus configurations with validation and Git integration.

## Tech Stack

- **FastAPI** - Modern Python web framework
- **Pydantic** - Data validation
- **ruamel.yaml** - YAML parsing with comment preservation
- **GitPython** - Git operations
- **Uvicorn** - ASGI server

## Features

- ✅ Read Prometheus configuration (prometheus.yml)
- ✅ Parse JSON service discovery files (node.json, windows.json, etc.)
- ✅ Configuration summary API
- ✅ Add/Delete Node Exporter targets
- ✅ Add/Delete Windows Exporter targets
- ✅ Add/Delete Blackbox ICMP targets
- ✅ Promtool validation (requires promtool installed)
- ✅ Git commit and push automation
- ✅ CORS support for frontend

## Project Structure

```
backend/
├── src/
│   ├── api/
│   │   └── routes/
│   │       ├── config.py       # Config read endpoints
│   │       ├── targets.py      # Target management endpoints
│   │       └── health.py       # Health check
│   ├── services/
│   │   ├── config/
│   │   │   ├── prometheus_config.py    # YAML parser
│   │   │   └── json_config_manager.py  # JSON file manager
│   │   ├── git/
│   │   │   └── git_service.py          # Git operations
│   │   └── validation/
│   │       └── promtool_validator.py   # Promtool integration
│   ├── models/
│   │   ├── config.py          # Config data models
│   │   ├── target.py          # Target data models
│   │   └── response.py        # API response models
│   ├── config.py              # App configuration
│   └── main.py                # FastAPI app
├── run.py                     # Server entry point
├── requirements.txt           # Python dependencies
└── .env                       # Environment variables
```

## Setup

### Prerequisites

- Python 3.10+
- Prometheus `promtool` binary (optional, for validation)
- Git repository with Prometheus config files

### Installation

1. Create virtual environment:
```bash
python -m venv venv
```

2. Activate virtual environment:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` to point to your Grafana repository:
```
GIT_REPO_PATH=C:/repos/Grafana
```

## Running the Server

### Development

```bash
python run.py
```

The API will be available at `http://localhost:3000`

API documentation (Swagger): `http://localhost:3000/docs`

### Production

```bash
uvicorn src.main:app --host 0.0.0.0 --port 3000 --workers 4
```

## API Endpoints

### Health & Config

- `GET /api/health` - Health check
- `GET /api/config` - Get full Prometheus configuration
- `GET /api/config/summary` - Get configuration summary
- `GET /api/jobs` - List all scrape jobs
- `GET /api/jobs/{job_name}` - Get specific job configuration

### Node Exporter Targets

- `GET /api/targets/node` - List all Node Exporter targets
- `POST /api/targets/node` - Add new Node Exporter target
- `DELETE /api/targets/node/{index}` - Delete Node Exporter target

Example POST request:
```json
{
  "hostname": "server01",
  "ip_address": "192.168.1.100",
  "port": 9100,
  "client": "CompanyName"
}
```

### Windows Exporter Targets

- `GET /api/targets/windows` - List all Windows Exporter targets
- `POST /api/targets/windows` - Add new Windows Exporter target

Example POST request:
```json
{
  "hostname": "win-server01",
  "ip_address": "192.168.1.101",
  "port": 9182,
  "client": "CompanyName"
}
```

### Blackbox ICMP Targets

- `GET /api/targets/blackbox` - List all Blackbox targets
- `POST /api/targets/blackbox` - Add new Blackbox target
- `DELETE /api/targets/blackbox/{target}` - Delete Blackbox target

Example POST request:
```json
{
  "link_name": "Office-Internet",
  "ip_address": "8.8.8.8",
  "client_name": "Main Office"
}
```

## Validation

The backend validates all configuration changes using `promtool` before committing to Git:

1. Client submits target via API
2. Backend adds target to config file
3. Backend runs `promtool check config`
4. If validation fails, rollback changes
5. If validation passes, commit to Git and push

## Git Workflow

Every successful configuration change:

1. Adds/modifies config files
2. Validates with promtool
3. Creates Git commit with descriptive message
4. Pushes to remote (triggers GitHub Actions deployment)

Commit messages follow this format:
```
Add Node Exporter target: server01 (192.168.1.100:9100)

🤖 Generated with Prometheus Config UI
```

## Environment Variables

```bash
# Git Configuration
GIT_REPO_PATH=C:/repos/Grafana           # Path to Grafana config repo
GIT_USER_NAME=Prometheus UI              # Git commit author name
GIT_USER_EMAIL=prometheus-ui@company.com # Git commit author email

# API Configuration
API_HOST=0.0.0.0                         # API bind address
API_PORT=3000                            # API port
API_RELOAD=True                          # Auto-reload on code changes

# CORS Configuration
CORS_ORIGINS=http://localhost:5173       # Allowed frontend origins

# Promtool Configuration
PROMTOOL_PATH=promtool                   # Path to promtool binary
```

## Error Handling

The API returns structured error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": ["Detailed error 1", "Detailed error 2"]
}
```

Common errors:
- **400 Bad Request**: Validation failed, duplicate target
- **404 Not Found**: Job or target not found
- **500 Internal Server Error**: Git operation failed, file I/O error

## Testing

Test the API using the interactive docs at `http://localhost:3000/docs`

Or use curl:
```bash
# Health check
curl http://localhost:3000/api/health

# Get config summary
curl http://localhost:3000/api/config/summary

# Add Node target
curl -X POST http://localhost:3000/api/targets/node \
  -H "Content-Type: application/json" \
  -d '{
    "hostname": "test-server",
    "ip_address": "192.168.1.50",
    "port": 9100,
    "client": "TestClient"
  }'
```

## Development

### Adding New Target Types

1. Create model in `src/models/target.py`
2. Add service methods in appropriate service class
3. Add API endpoints in `src/api/routes/targets.py`
4. Update frontend API client

### Code Style

Format code with Black:
```bash
black src/
```

## Promtool Installation

### Windows

Download Prometheus from https://prometheus.io/download/ and add `promtool.exe` to PATH.

### Linux

```bash
# Ubuntu/Debian
apt-get install prometheus

# Or download binary
wget https://github.com/prometheus/prometheus/releases/download/v2.45.0/prometheus-2.45.0.linux-amd64.tar.gz
tar xvf prometheus-2.45.0.linux-amd64.tar.gz
cp prometheus-2.45.0.linux-amd64/promtool /usr/local/bin/
```

## Production Deployment

See the main [README.md](../README.md) for Docker and systemd deployment instructions.

## Security Notes

- API currently has no authentication (add before production)
- Git credentials should use SSH keys, not passwords
- Validate all user input before processing
- Rate limit API endpoints in production
- Use HTTPS in production (Nginx reverse proxy)

## Troubleshooting

### "No module named 'src'"

Use `run.py` instead of running `src/main.py` directly.

### "promtool not found"

Either install Prometheus or set `PROMTOOL_PATH` to the correct binary location.

### Git push fails

Check:
- SSH keys are configured
- Repository has write access
- Network connectivity to GitHub

### Validation always fails

Check:
- `promtool` is installed and in PATH
- Config files have correct syntax
- JSON files are valid JSON
