# OrbitGuard — Space Debris Monitoring & Collision Decision Support

AI-assisted orbital debris monitoring and collision-avoidance **decision-support dashboard**. OrbitGuard shows tracked objects on an interactive 3D orbital map, raises collision alerts, reports sensor-network health, and lets operators ask an AI assistant about what they are seeing.

> **Scope note.** OrbitGuard is a student simulation and decision-support prototype, not a certified flight-safety system. Do not use its outputs to command real spacecraft. Real collision probabilities and maneuver recommendations require validated orbit determination, uncertainty propagation and operator review. Parts of the backend use clearly labelled demo data.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [Design and product docs](#design-and-product-docs)
- [Team](#team)
- [Roadmap](#roadmap)
- [License](#license)

---

## Features

| Area | Description |
|---|---|
| **Overview dashboard** | At-a-glance summary of tracked objects, active collision alerts and system status |
| **3D orbital map** | Three.js scene showing Earth, orbits and tracked objects (converted from an earlier 2D map) |
| **Collision alerts** | Ranked alerts with severity levels for close approaches |
| **Sensor network** | Status and health of the ground and space sensors feeding the platform |
| **AI assistant** | Ask questions about objects, alerts and risk in plain language |
| **Authentication** | Sign up and log in with Firebase Authentication |
| **Realtime data** | Create, read, update and delete records in Firebase Realtime Database |
| **Responsive dark UI** | Aerospace-style interface that works on desktop and smaller screens |

## Tech stack

- **Frontend:** React, TypeScript, Vite, Three.js
- **Backend:** Python, FastAPI (demo endpoints and API integration for the AI assistant)
- **Auth and data:** Firebase Authentication, Firebase Realtime Database
- **Tooling:** Git/GitHub workflow documented in `docs/`

## Architecture

```
                ┌────────────────────────────┐
                │  React + TypeScript (Vite) │
                │  Dashboard · 3D map · UI   │
                └──────┬───────────────┬─────┘
                       │               │
          Firebase SDK │               │ HTTP (REST)
                       ▼               ▼
        ┌──────────────────────┐   ┌──────────────────────┐
        │ Firebase Auth +      │   │ FastAPI backend      │
        │ Realtime Database    │   │ demo data endpoints  │
        └──────────────────────┘   │ AI assistant API     │
                                   └──────────────────────┘
```

<!-- TODO: confirm which layer calls the AI provider (frontend or backend) and adjust the diagram. -->

## Project structure

```
OrbitGuard/
├── backend/     # FastAPI app (app/main.py), requirements.txt
├── docs/        # Team workflow, task sets, design system, product assumptions, wireframe
├── frontend/    # React + TypeScript + Vite dashboard
├── .gitignore
└── README.md
```

See `docs/GITHUB_WORKFLOW.md` and `docs/SIX_SETS.md` for how the team splits work and uses branches.

## Getting started

### Requirements

- Node.js 20+
- Python 3.10+ (3.12 or 3.13 recommended; 3.14 is very new and some packages may not support it yet)
- Git

### 1. Clone

```bash
git clone https://github.com/SinchanaRao07/OrbitGuard.git
cd OrbitGuard
```

### 2. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>.

### 3. Run the backend

Open a second terminal. **Run uvicorn from inside `backend/`**, because the `app` package lives there.

Windows (PowerShell):

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

macOS / Linux:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Interactive API docs: <http://localhost:8000/docs>

## Configuration

Secrets must **never** be committed. Keep them in local `.env` files, which are git-ignored.

**Frontend (`frontend/.env`)** holds your Firebase web-app settings (API key, auth domain, database URL, project ID, app ID). Create the project in the Firebase console, enable *Email/Password* sign-in and a *Realtime Database*, then copy the values into `.env` using the variable names the code expects.

**Backend (`backend/.env`)** holds the AI provider key if the backend calls it.

<!-- TODO: add a committed .env.example listing the exact variable names used in frontend/src and backend/app. -->

## Troubleshooting

| Problem | Fix |
|---|---|
| `ModuleNotFoundError: No module named 'app'` | You are in the wrong folder. `cd backend` first, then run uvicorn. |
| `Activate.ps1 cannot be loaded` | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then activate again. |
| A Python package fails to install | Use Python 3.12 or 3.13 in a fresh virtual environment. |
| Port 5173 or 8000 already in use | Stop the other process, or change the port (`--port 8001`, `npm run dev -- --port 5174`). |
| Firebase login fails | Check the `.env` values, that Email/Password sign-in is enabled, and that `localhost` is an authorised domain. |
| Frontend cannot reach the API | Confirm the backend is running on port 8000 and the frontend's API base URL matches. |

## Design and product docs

- Design system: colors, typography, spacing and components for the dashboard UI
- Product assumptions: who the users are and what the product does and does not claim
- Low-fidelity wireframe: the original layout plan

<!-- TODO: link these to their exact file names under docs/. -->

## Team

| Member | Contributions |
|---|---|
| **Spandana S** ([@spo127](https://github.com/spo127)) | Product assumptions, design system, README; Three.js orbital scene; sensor network; AI assistant integration; login page |
| **Sinchana Rao M** ([@SinchanaRao07](https://github.com/SinchanaRao07)) | Firebase Authentication; Realtime Database CRUD; overview dashboard; sidebar; 2D-to-3D orbital map; low-fidelity wireframe; auth page redesign |

## Roadmap

- Replace demo data with real orbital data: TLE ingestion and propagation
- Validated collision-probability calculation with uncertainty
- Maneuver suggestions with fuel-cost estimates
- Role-based access and per-user saved views
- Automated tests and CI

## License

Add a license (for example MIT), or state that the project is submitted for academic evaluation.