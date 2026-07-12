# Release Notes — v1.0.0

## Overview

AegisAI Enterprise SIEM v1.0.0 introduces a polished, interactive security operations workspace for alert triage, case management, incident analysis, threat intelligence, and reporting.

## Highlights

- Modern React/TypeScript SOC dashboard experience
- AI-assisted incident analysis and remediation context
- MITRE ATT&CK mapping in the investigation workflow
- Threat intelligence and IOC lookup views
- Case management and reporting workflows
- Local FastAPI telemetry backend for live host monitoring and file integrity events

## Included Features

- Dashboard, timeline, analytics, and report views
- Alert center and case management modules
- Synthetic and live telemetry example datasets
- HTML/CSV/JSON report artifact generation
- Local backend support for Windows host telemetry samples

## Known Limitations

- Some features are demo-oriented and use curated datasets
- Gemini AI integration requires a valid API key for full live enrichment
- Local telemetry monitoring is most effective on Windows environments

## Upgrade Notes

- Ensure your environment variables are configured before running the app locally
- Install Python dependencies with `pip install -r requirements.txt`
- Start the application with `npm run dev`
