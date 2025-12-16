# Prometheus Configuration UI - Frontend

React-based web interface for managing Prometheus configurations without editing YAML files.

## Tech Stack

- **React 18** with TypeScript
- **Vite** - Fast build tool and dev server
- **Material-UI (MUI)** - Component library
- **React Hook Form + Zod** - Form handling and validation
- **React Query** - Server state management
- **React Router** - Client-side routing
- **Axios** - HTTP client

## Project Structure

```
src/
├── api/                    # API client and endpoints
│   ├── client.ts          # Axios wrapper
│   ├── endpoints.ts       # API endpoint definitions
│   └── types.ts           # API types
├── components/            # Reusable components
│   ├── common/           # Common UI components
│   ├── forms/            # Form components
│   └── layout/           # Layout components (Header, Sidebar)
├── features/             # Feature modules
│   ├── dashboard/        # Dashboard page
│   ├── targets/          # Target management
│   ├── workflows/        # Add target workflows
│   └── jobs/             # Job management
├── hooks/                # Custom React hooks
├── utils/                # Utility functions
└── styles/               # Global styles
```

## Development

### Prerequisites

- Node.js 18+ and npm

### Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Update the API URL in `.env` if needed:
```
VITE_API_URL=http://localhost:3000/api
```

### Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

Build output will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Features

### Current (Phase 1)

- ✅ Dashboard with configuration summary
- ✅ View total jobs and targets
- ✅ Navigation structure
- ✅ Material-UI theme with Prometheus branding

### Coming Soon

- Add Linux Server workflow
- Add Windows Server workflow
- Add Blackbox (ICMP) target workflow
- Add 3CX target workflow
- Add Fortigate target workflow
- Target list with edit/delete
- Job details view
- Configuration validation display

## API Integration

The frontend expects the backend API to be running on `http://localhost:3000/api` by default.

### API Endpoints Used

- `GET /api/config/summary` - Configuration summary
- `GET /api/jobs` - List all jobs
- `GET /api/targets/:type` - List targets by type
- `POST /api/targets/:type` - Add new target
- `PUT /api/targets/:type/:id` - Update target
- `DELETE /api/targets/:type/:id` - Delete target

## Environment Variables

- `VITE_API_URL` - Backend API base URL (default: `http://localhost:3000/api`)

## Contributing

When adding new features:

1. Create components in appropriate feature folders
2. Define API types in `api/types.ts`
3. Add API endpoints to `api/endpoints.ts`
4. Use React Query for data fetching
5. Use React Hook Form + Zod for forms
6. Follow Material-UI design patterns
