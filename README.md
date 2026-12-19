# OrbitGuard

**Space debris monitoring and collision decision support.**

OrbitGuard is a student project that shows what a mission-control dashboard for orbital debris could look like. It displays satellites and debris in 3D, flags objects that may come dangerously close to each other, and includes an AI chatbot that explains the risk and suggests safer options such as trajectory adjustments or avoidance manoeuvres.

> **This is a simulation and decision-support prototype, not a certified flight-safety system.** All data is demo data. Do not use it to command real spacecraft.

---

## The idea

Thousands of satellites and pieces of debris share low Earth orbit. A collision can destroy a satellite and create even more debris. Operators often don't have much time to go through raw data, so OrbitGuard turns it into something quick to read: what is at risk, how close it will get, and what could be done about it.

**Who it's for:** space agencies, satellite operators, mission-control teams, aerospace researchers and university space programmes.

**Inspiration:** [Armory](https://www.armory.in/), an Indian defence startup (backed by Antler, among others) building counter-drone systems. Their product detects a threat, verifies it and helps operators respond within seconds, and shows only priority alerts so operators aren't buried in noise. We liked that "detect, verify, respond" flow and the mission-control feel, and applied it to a different problem: spotting collision risks in orbit and helping operators decide what to do about them. We did not copy their website, UI or code.

---

## Features

- **3D orbital view:** Earth with orbiting satellites and debris. Drag to rotate, click an object to see its details.
- **Dashboard:** tracked objects, active conjunctions, system readiness and data latency at a glance.
- **Conjunction alerts:** a list of close-approach events with miss distance, time to closest approach and risk level.
- **Tracked objects catalogue:** filter between satellites and debris.
- **AI assistant:** ask about an alert and get a plain-language explanation and possible response options. A human always makes the final call.
- **Sensor network:** simulated sensor nodes with signal quality, latency and online/degraded status.

### What the MVP does *not* do

- Control real satellites
- Use classified agency data
- Guarantee real-time tracking of every object
- Make decisions without human approval
- Remove debris

---

## Tech stack

- **Frontend:** React, TypeScript, Vite, Recharts, Three.js (`@react-three/fiber`, `@react-three/drei`), lucide-react
- **Backend (demo API):** Python, FastAPI
- **Data:** dummy data for objects, alerts and sensors

---

## Getting started

You'll need Node.js 20+ and Python 3.10+.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### Backend (optional)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs are at http://localhost:8000/docs

---

## Project structure

```
OrbitGuard/
├── frontend/      # dashboard UI and 3D orbit scene
│   └── src/
├── backend/       # demo FastAPI endpoints and tests
├── docs/          # team workflow and work plan
├── PRODUCT-ASSUMPTIONS.md
├── DESIGN-SYSTEM.md
└── README.md
```

---

## Documents

- [Product assumptions](PRODUCT-ASSUMPTIONS.md)
- [Design system](DESIGN-SYSTEM.md)
- [Wireframe](WIREFRAME/)
- [GitHub workflow](docs/GITHUB_WORKFLOW.md)

---

## Team

| Name | GitHub | What they built |
|---|---|---|
| Sinchana Rao M | [@SinchanaRao07](https://github.com/SinchanaRao07) |wireframe, Project setup and first demo, sidebar redesign, overview dashboard, started the 2D to 3D orbital map conversion |
| Spandana S | [@spo127](https://github.com/spo127) | Three.js orbital scene, styling updates, sensor network page, all documentation (product assumptions, design system, README) |

---

## Future ideas

- Real orbit data (TLE files) and orbit propagation
- Proper closest-approach screening and risk scoring
- A live AI provider behind the assistant, with guardrails
- Manoeuvre simulation