# OrbitGuard — Space Debris Monitoring & Collision Decision Support

AI-assisted orbital debris monitoring and collision-avoidance **decision-support dashboard**. OrbitGuard shows tracked objects on an interactive 3D orbital map, raises collision alerts, reports sensor-network health, and lets operators ask an AI chatbot about what they are seeing.

**Live demo:** <https://orbitguard-frontend-lake.vercel.app>


> **Scope note.** OrbitGuard is a student simulation and decision-support prototype, not a certified flight-safety system. Do not use its outputs to command real spacecraft. Real collision probabilities and maneuver recommendations require validated orbit determination, uncertainty propagation and operator review. Parts of the app use clearly labelled demo data.



---

## Table of contents

- [Inspiration](#inspiration)
- [Features](#features)
- [Tech Sprint 2.0 requirements](#tech-sprint-20-requirements)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Firebase setup and security rules](#firebase-setup-and-security-rules)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Documentation](#documentation)
- [Team](#team)
- [Roadmap](#roadmap)
- [License](#license)

---

## Inspiration

The idea is inspired by defence-tech startups building sovereign airspace and threat-awareness systems, for example [Armory](https://www.armory.in/), an Indian counter-drone company. Their emphasis on networked detection, prioritised alerts that show operators only what matters, and readable system logs shaped our product thinking. OrbitGuard applies a similar "one unit sees, all units know" idea to the orbital domain: monitoring debris and satellites instead of drones. All code, design and copy in this repository are our own implementation.

## Features

| Area | Description |
|---|---|
| **Overview dashboard** | Summary of tracked objects, active collision alerts and system status |
| **3D orbital map** | Three.js scene with Earth, orbits and tracked objects (evolved from an earlier 2D map) |
| **Collision alerts** | Ranked alerts with severity levels for close approaches |
| **Sensor network** | Status and health of the sensors feeding the platform |
| **AI chatbot** | Gemini + LangChain assistant that answers questions about orbital debris and the product, with message history |
| **Authentication** | Email/password and Google sign-in, protected routes, logout |
| **Realtime data** | Per-user create, read, update and delete of core records in Firebase Realtime Database |
| **Public API data** | Live data from a public REST API with loading, error and empty states |
| **Responsive dark UI** | Aerospace-style interface that works on desktop and smaller screens |

## Tech Sprint 2.0 requirements

| Requirement | How OrbitGuard meets it |
|---|---|
| **Authentication** | Firebase Authentication with Email & Password and Google Sign-In; protected routes; logout; auth state shared through React Context |
| **Realtime Database CRUD** | Full CRUD on the core product data, stored per user (`/users/{uid}/...`), protected by database security rules |
| **Public REST API** | `<!-- TODO: name the API, e.g. its provider and endpoint -->` fetched with fetch/axios, with loading, error and empty states |
| **AI chatbot** | Google Gemini through LangChain in a Next.js API route; chat UI with message history; answers scoped to the product; key only in environment variables |
| **Deployment and Git** | Deployed on Vercel; this README with setup steps; `.env.example`; regular commits and PRs from both members |
| **Baseline** | Product Assumptions and Design System documents, wireframe, GitHub issues and task split, reusable components, React Context, realistic data |

## Tech stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, Three.js <!-- TODO: confirm the frontend is Next.js (the Tech Sprint 2.0 brief requires it) -->
- **State:** React Context (auth state and shared app state)
- **Auth and data:** Firebase Authentication, Firebase Realtime Database
- **AI:** Google Gemini via LangChain, called from a Next.js API route
- **Public data:** one public REST API (see requirements table)
- **Backend (demo endpoints):** Python, FastAPI in `backend/` <!-- TODO: keep or remove depending on whether it is still used -->
- **Hosting:** Vercel

## Architecture

```
┌──────────────────────────────────────────────┐
│          Next.js app (React + TypeScript)    │
│  Pages · Context · Dashboard · 3D map · Chat │
│                                              │
│   /api/chat  ──►  LangChain ──► Gemini API   │
└───────┬─────────────────────┬────────────────┘
        │ Firebase SDK        │ fetch / axios
        ▼                     ▼
┌─────────────────────┐  ┌────────────────────┐
│ Firebase Auth       │  │ Public REST API    │
│ Realtime Database   │  └────────────────────┘
│ (per-user + rules)  │
└─────────────────────┘
```

API keys for Gemini are only used on the server side (inside the API route) and are never sent to the browser.

## Project structure

```
OrbitGuard/
├── backend/     # FastAPI demo endpoints (app/main.py)
├── docs/        # Workflow, task sets, product assumptions, design system, wireframe
├── frontend/    # Next.js + TypeScript + Tailwind app
├── .gitignore
└── README.md
```

See `docs/GITHUB_WORKFLOW.md` and `docs/SIX_SETS.md` for the branching rules and how the work is split.

## Getting started

### Requirements

- Node.js 20+
- A Firebase project (free Spark plan is enough)
- A Google Gemini API key from Google AI Studio
- Python 3.10+ (only if you run the FastAPI backend)

### 1. Clone and install

```bash
git clone https://github.com/SinchanaRao07/OrbitGuard.git
cd OrbitGuard/frontend
npm install
```

### 2. Add environment variables

```bash
cp .env.example .env.local        # Windows PowerShell: Copy-Item .env.example .env.local
```

Fill in the values (see [Environment variables](#environment-variables)).

### 3. Run the app

```bash
npm run dev
```

Open <http://localhost:3000> <!-- TODO: use http://localhost:5173 if the frontend is still Vite -->.

### 4. Optional: run the FastAPI backend

**Run uvicorn from inside `backend/`**, because the `app` package lives there.

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

API docs: <http://localhost:8000/docs>

## Environment variables

Never commit real keys. `.env.local` is git-ignored; commit only `.env.example` with empty placeholders.

```bash
# frontend/.env.example

# Firebase web app config (Firebase console > Project settings > Your apps)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_DATABASE_URL=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Gemini (server-side only, no NEXT_PUBLIC_ prefix)
GOOGLE_API_KEY=

# Public REST API (only if it needs a key)
# PUBLIC_API_KEY=
```

<!-- TODO: make these names match the ones actually used in the code. -->

Firebase web config values are identifiers rather than secrets, but the **Gemini key is a secret**: keep it server-side only and set it in the Vercel dashboard too. If a key was ever committed, rotate it in the provider console, because deleting it from the repo does not remove it from git history.

## Firebase setup and security rules

1. Create a project in the [Firebase console](https://console.firebase.google.com).
2. **Authentication → Sign-in method:** enable *Email/Password* and *Google*.
3. **Authentication → Settings → Authorized domains:** add `localhost` and your Vercel domain (`orbitguard-frontend-lake.vercel.app`).
4. **Realtime Database:** create a database and paste these rules so each user can only access their own data:

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    }
  }
}
```

<!-- TODO: if your data lives under a different path (for example /objects/{uid}), adjust the rules to match. -->

## Deployment

The app is deployed on Vercel: <https://orbitguard-frontend-lake.vercel.app>

1. Import the GitHub repository in Vercel and set the root directory to `frontend`.
2. Add every variable from `.env.example` under *Project settings → Environment Variables*.
3. Redeploy, then add the Vercel domain to Firebase authorized domains.

## Troubleshooting

| Problem | Fix |
|---|---|
| `ModuleNotFoundError: No module named 'app'` | `cd backend` first, then run uvicorn. |
| `Activate.ps1 cannot be loaded` | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then activate again. |
| Google sign-in popup fails | Add the domain to Firebase *Authorized domains* and confirm Google sign-in is enabled. |
| `Permission denied` from the database | Check you are signed in and that the data path is under `users/{your uid}`. |
| Chatbot returns an error | Confirm `GOOGLE_API_KEY` is set (locally and in Vercel) and restart the dev server after editing `.env.local`. |
| Works locally but not on Vercel | Environment variables must be added in Vercel and the project redeployed. |
| A Python package fails to install | Use Python 3.12 or 3.13 in a fresh virtual environment. |

## Documentation

- Product Assumptions: who the users are and what the product does and does not claim
- Design System: colors, typography and components (`DESIGN_SYSTEM.md`)
- Low-fidelity wireframe: the original layout plan
- `docs/GITHUB_WORKFLOW.md`, `docs/SIX_SETS.md`: team workflow and task split

<!-- TODO: link each document with its exact file name under docs/. -->

## Team

| Member | Contributions |
|---|---|
| **Spandana S** ([@spo127](https://github.com/spo127)) | Product assumptions, design system, README; Three.js orbital scene; sensor network; AI assistant integration; login page |
| **Sinchana Rao M** ([@SinchanaRao07](https://github.com/SinchanaRao07)) | Wireframe, Firebase Authentication; Realtime Database CRUD; overview dashboard; sidebar; 2D-to-3D orbital map; low-fidelity wireframe; auth page redesign |

Both members can explain every part of the implementation.

## Roadmap

- Replace demo data with real orbital data: TLE ingestion and propagation
- Validated collision-probability calculation with uncertainty
- Maneuver suggestions with fuel-cost estimates
- Automated tests and CI

## License

Add a license (for example MIT), or state that the project is submitted for academic evaluation.
