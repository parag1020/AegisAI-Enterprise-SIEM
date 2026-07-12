# AegisAI Enterprise SIEM

<div align="center">
  <img src="https://img.shields.io/badge/AegisAI-Enterprise%20SIEM-0F172A?style=for-the-badge&logo=shield&logoColor=white" alt="AegisAI Enterprise SIEM" />
  <br />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/SQLite-3.0-003B57?logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/Gemini-AI-8E75F8?logo=google&logoColor=white" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License" />
</div>

An AI-powered Enterprise Security Information and Event Management platform for autonomous SOC monitoring, AI-assisted incident analysis, MITRE ATT&CK mapping, threat intelligence, IOC lookup, case management, audit reporting, security analytics, and AI-driven SOAR capabilities.

## Overview

AegisAI Enterprise SIEM brings together a modern React/TypeScript front end, a FastAPI local telemetry backend, SQLite-backed persistence, and Gemini-powered reasoning to help security teams triage, investigate, and respond to suspicious activity with speed and clarity.

The platform is designed for SOC analysts, incident responders, blue teams, and security architects who need a unified workspace for:

- Autonomous alert triage and enrichment
- Cross-stack security investigations using live telemetry and synthetic incident datasets
- MITRE ATT&CK-driven analysis and contextual playback
- Threat intelligence and IOC correlation
- Case management with analyst workflows and audit history
- Executive-ready reporting and analytics dashboards

## Features

### Core capabilities
- Autonomous SOC dashboard with alert, timeline, and case views
- AI Incident Analysis with remediation guidance and explanation layers
- MITRE ATT&CK mapping for alerts and investigation context
- Threat Intelligence and IOC Lookup workflows
- Case Management with historical comments and status tracking
- Report generation in HTML, CSV, and JSON formats
- Security analytics for risk trend visibility and operational readiness
- SOAR-style orchestration concepts for rapid containment and investigation

### Local telemetry mode
- Real-time Windows/host monitoring using a FastAPI-based local backend
- File Integrity Monitoring (FIM) and local alert generation
- Live telemetry snapshots for process, socket, service, and event log inspection
- WebSocket-driven event streaming for near-real-time analyst updates

## Screenshots

> Placeholder screenshots for the public GitHub landing page and release assets.

![Dashboard Preview](https://via.placeholder.com/1600x900/0F172A/FFFFFF?text=AegisAI+Enterprise+SIEM+Dashboard)

![AI Incident Analysis Preview](https://via.placeholder.com/1600x900/111827/FFFFFF?text=AI+Incident+Analysis)

![Reports & Analytics Preview](https://via.placeholder.com/1600x900/1F2937/FFFFFF?text=Security+Reports+and+Analytics)

## Architecture

```mermaid
flowchart LR
    Analyst[Security Analyst] --> UI[React + TypeScript UI]
    UI --> API[Express/Vite API Layer]
    API --> DB[(SQLite / JSON Data Store)]
    API --> Gemini[Gemini AI Services]
    UI --> Local[FastAPI Local Telemetry Backend]
    Local --> Telemetry[Host Telemetry / Alerts / Logs]
```

## Technology Stack

### Frontend
- React 19
- TypeScript 5.8
- Vite
- Lucide icons and motion animations

### Backend
- FastAPI
- Python 3.10+
- SQLite for local data persistence
- WebSocket support for live telemetry streaming

### AI & APIs
- Google Gemini AI SDK
- REST API integration patterns
- Structured incident and report generation flows

## Installation

### Prerequisites
- Node.js 20+
- Python 3.10+
- npm or pnpm
- Git

### 1) Clone the repository
```bash
git clone https://github.com/your-username/aegisai-enterprise-siem.git
cd aegisai-enterprise-siem
```

### 2) Install frontend dependencies
```bash
npm install
```

### 3) Install Python dependencies
```bash
python -m pip install -r requirements.txt
```

### 4) Configure environment variables
```bash
cp .env.example .env
```

Update the values in `.env`:
- `GEMINI_API_KEY` for Gemini API access
- `APP_URL` for app routing and callback contexts

## Running Locally

### Start the application
```bash
npm run dev
```

This starts the Vite/Express application locally on `http://localhost:3000`.

### Start the local telemetry backend (optional)
```bash
python local_backend.py
```

The local backend exposes a FastAPI service that can be used for endpoint telemetry, file monitoring, and live event streaming on port `8001`.

### Windows convenience scripts
```bat
install.bat
run.bat
```

## Folder Structure

```text
.
├── src/                     # React application source
│   ├── components/          # Dashboard, alerts, timeline, reports, analytics, etc.
│   ├── contexts/            # App context providers
│   └── types.ts             # Shared TypeScript interfaces
├── data/                    # Sample datasets and generated reports
├── monitored_folder/        # Local folder used by the telemetry monitor
├── local_backend.py         # FastAPI-based local EDR telemetry service
├── server.ts                # Express/Vite API and app bootstrap
├── requirements.txt         # Python dependencies
├── package.json             # Frontend dependencies and scripts
├── .env.example             # Example environment variables
└── README.md                # Project documentation
```

## Usage

1. Open the application in your browser at `http://localhost:3000`.
2. Inspect the SOC dashboard for simulated alerts, cases, reports, and threat intel.
3. Switch into AI Incident Analysis for an enriched review workflow.
4. Use the Threat Intel and IOC Lookup views to investigate external indicators.
5. Optionally launch the local backend for live telemetry and file monitoring on Windows hosts.

## Security Features

- Local-first operational model for telemetry-sensitive environments
- Structured audit trail for investigations and case updates
- Threat telemetry enrichment via MITRE ATT&CK mapping and IOC context
- Runtime-safe backend components designed for local/edge deployment scenarios
- Secure-by-default guidance for environment variable management and secret handling

## Future Roadmap

- Production-grade authentication and RBAC
- Real connector integrations for SIEM, EDR, and cloud providers
- Expanded threat intelligence ingestion pipelines
- Graph-based attack path visualization
- Automated playbook execution and remediation workflows
- Multi-tenant deployment support for enterprise environments

## Project Status

- Current release: `v1.0.0`
- Status: Active development / preview release
- Primary focus: UI polish, backend reliability, and analytics maturity

## Contributing

Contributions are welcome. Please review [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Author

Created and maintained by Parag Patel.

## Acknowledgements

- Google Gemini for AI-assisted analysis workflows
- The React, TypeScript, FastAPI, and Python open-source communities
- MITRE ATT&CK for structured threat taxonomy support
- Security practitioners and SOC teams who continue to inspire the design of this platform

